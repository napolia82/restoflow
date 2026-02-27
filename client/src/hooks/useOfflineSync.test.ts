import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useOfflineSync } from './useOfflineSync';

describe('useOfflineSync', () => {
  beforeEach(() => {
    // 清除 IndexedDB
    const request = indexedDB.deleteDatabase('restoflow-db');
    request.onerror = () => console.error('Failed to delete database');
  });

  it('應該初始化 offline sync hook', () => {
    const hook = useOfflineSync();
    expect(hook).toBeDefined();
    expect(hook.storage).toBeDefined();
    expect(hook.syncPendingRequests).toBeDefined();
  });

  it('應該檢測在線狀態', () => {
    const hook = useOfflineSync();
    expect(typeof hook.isOnline).toBe('boolean');
  });

  it('應該能夠添加待同步的請求', async () => {
    const hook = useOfflineSync();
    
    const request = {
      url: '/api/test',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ test: 'data' }),
      timestamp: Date.now(),
    };

    const id = await hook.storage.addPendingRequest(request);
    expect(id).toBeGreaterThan(0);
  });

  it('應該能夠檢索待同步的請求', async () => {
    const hook = useOfflineSync();
    
    const request = {
      url: '/api/test',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ test: 'data' }),
      timestamp: Date.now(),
    };

    await hook.storage.addPendingRequest(request);
    const requests = await hook.storage.getPendingRequests();
    
    expect(requests.length).toBeGreaterThan(0);
    expect(requests[0].url).toBe('/api/test');
  });

  it('應該能夠刪除待同步的請求', async () => {
    const hook = useOfflineSync();
    
    const request = {
      url: '/api/test',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ test: 'data' }),
      timestamp: Date.now(),
    };

    const id = await hook.storage.addPendingRequest(request);
    await hook.storage.deletePendingRequest(id);
    
    const requests = await hook.storage.getPendingRequests();
    expect(requests.length).toBe(0);
  });

  it('應該能夠緩存數據', async () => {
    const hook = useOfflineSync();
    
    const testData = { name: 'Test Employee', role: 'Manager' };
    await hook.storage.cacheData('employee-1', testData);
    
    const cached = await hook.storage.getCachedData('employee-1');
    expect(cached).toBeDefined();
    expect(cached?.value).toEqual(testData);
  });

  it('應該能夠清除所有緩存', async () => {
    const hook = useOfflineSync();
    
    // 添加一些緩存數據
    await hook.storage.cacheData('key1', { data: 'value1' });
    await hook.storage.cacheData('key2', { data: 'value2' });
    
    // 清除緩存
    await hook.storage.clearCache();
    
    // 驗證緩存已清除
    const cached1 = await hook.storage.getCachedData('key1');
    const cached2 = await hook.storage.getCachedData('key2');
    
    expect(cached1).toBeUndefined();
    expect(cached2).toBeUndefined();
  });

  it('應該能夠同步待同步的請求', async () => {
    const hook = useOfflineSync();
    
    // Mock fetch
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
    });
    
    global.fetch = mockFetch;
    
    // 添加待同步的請求
    const request = {
      url: '/api/test',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ test: 'data' }),
      timestamp: Date.now(),
    };
    
    const id = await hook.storage.addPendingRequest(request);
    
    // 同步請求
    await hook.syncPendingRequests();
    
    // 驗證 fetch 被調用
    expect(mockFetch).toHaveBeenCalled();
    
    // 驗證請求已被刪除
    const requests = await hook.storage.getPendingRequests();
    expect(requests.length).toBe(0);
  });
});
