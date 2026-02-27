import { useEffect, useRef, useCallback } from 'react';

/**
 * 離線存儲和同步 Hook
 * 用於在離線時存儲數據,有網絡時自動同步
 */

interface StoredRequest {
  id?: number;
  url: string;
  method: string;
  headers: Record<string, string>;
  body?: string;
  timestamp: number;
}

interface CachedData {
  key: string;
  value: unknown;
  timestamp: number;
}

class OfflineStorage {
  private dbPromise: Promise<IDBDatabase> | null = null;

  async getDB(): Promise<IDBDatabase> {
    if (this.dbPromise) {
      return this.dbPromise;
    }

    this.dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open('restoflow-db', 1);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains('pending-requests')) {
          db.createObjectStore('pending-requests', {
            keyPath: 'id',
            autoIncrement: true,
          });
        }
        if (!db.objectStoreNames.contains('cached-data')) {
          db.createObjectStore('cached-data', { keyPath: 'key' });
        }
      };
    });

    return this.dbPromise;
  }

  async addPendingRequest(request: StoredRequest): Promise<number> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['pending-requests'], 'readwrite');
      const store = transaction.objectStore('pending-requests');
      const dbRequest = store.add(request);

      dbRequest.onerror = () => reject(dbRequest.error);
      dbRequest.onsuccess = () => resolve(dbRequest.result as number);
    });
  }

  async getPendingRequests(): Promise<StoredRequest[]> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['pending-requests'], 'readonly');
      const store = transaction.objectStore('pending-requests');
      const request = store.getAll();

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result as StoredRequest[]);
    });
  }

  async deletePendingRequest(id: number): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['pending-requests'], 'readwrite');
      const store = transaction.objectStore('pending-requests');
      const request = store.delete(id);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  async cacheData(key: string, value: unknown): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['cached-data'], 'readwrite');
      const store = transaction.objectStore('cached-data');
      const request = store.put({
        key,
        value,
        timestamp: Date.now(),
      });

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  async getCachedData(key: string): Promise<CachedData | undefined> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['cached-data'], 'readonly');
      const store = transaction.objectStore('cached-data');
      const request = store.get(key);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result as CachedData | undefined);
    });
  }

  async clearCache(): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['cached-data'], 'readwrite');
      const store = transaction.objectStore('cached-data');
      const request = store.clear();

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }
}

const storage = new OfflineStorage();

/**
 * Hook: 使用離線存儲
 * 在離線時存儲 API 請求,有網絡時自動同步
 */
export function useOfflineSync() {
  const syncInProgressRef = useRef(false);

  const syncPendingRequests = useCallback(async () => {
    if (syncInProgressRef.current) return;

    syncInProgressRef.current = true;
    try {
      const requests = await storage.getPendingRequests();
      console.log('[useOfflineSync] Found pending requests:', requests.length);

      for (const request of requests) {
        try {
          const response = await fetch(request.url, {
            method: request.method,
            headers: request.headers,
            body: request.body,
          });

          if (response.ok) {
            await storage.deletePendingRequest(request.id!);
            console.log('[useOfflineSync] Synced request:', request.url);
          }
        } catch (error) {
          console.error('[useOfflineSync] Failed to sync request:', error);
        }
      }
    } finally {
      syncInProgressRef.current = false;
    }
  }, []);

  useEffect(() => {
    // 監聽網絡狀態變化
    const handleOnline = () => {
      console.log('[useOfflineSync] Back online, syncing...');
      syncPendingRequests();
    };

    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [syncPendingRequests]);

  return {
    storage,
    syncPendingRequests,
    isOnline: navigator.onLine,
  };
}

/**
 * Hook: 使用離線數據緩存
 * 自動緩存 API 響應,離線時使用緩存
 */
export function useOfflineCache(key: string, data: unknown) {
  useEffect(() => {
    if (data) {
      storage.cacheData(key, data).catch(console.error);
    }
  }, [key, data]);

  const getCached = useCallback(async () => {
    return storage.getCachedData(key);
  }, [key]);

  return { getCached };
}

/**
 * 攔截 fetch 請求,在離線時存儲待同步
 */
export function setupOfflineInterceptor() {
  const originalFetch = window.fetch;

  window.fetch = async (
    input: RequestInfo | URL,
    init?: RequestInit
  ): Promise<Response> => {
    try {
      const response = await originalFetch(input, init);
      return response;
    } catch (error) {
      // 網絡錯誤
      if (!navigator.onLine) {
        console.log('[Offline] Network error, storing request for later sync');

        let url: string;
        if (typeof input === 'string') {
          url = input;
        } else if (input instanceof URL) {
          url = input.href;
        } else if (input instanceof Request) {
          url = input.url;
        } else {
          url = String(input);
        }
        const method = init?.method || 'GET';

        // 只存儲 POST/PUT/DELETE 請求
        if (['POST', 'PUT', 'DELETE'].includes(method)) {
          const request: StoredRequest = {
            url,
            method,
            headers: init?.headers as Record<string, string> || {},
            body: typeof init?.body === 'string' ? init.body : undefined,
            timestamp: Date.now(),
          };

          try {
            await storage.addPendingRequest(request);
            console.log('[Offline] Request stored:', url);
          } catch (storageError) {
            console.error('[Offline] Failed to store request:', storageError);
          }
        }
      }

      throw error;
    }
  };

  return () => {
    window.fetch = originalFetch;
  };
}

export default useOfflineSync;
