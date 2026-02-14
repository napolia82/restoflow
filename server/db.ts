import { eq, and, gte, lte, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, users, 
  companies, InsertCompany,
  shifts, InsertShift,
  payrolls, InsertPayroll,
  suppliers, InsertSupplier,
  inventory, InsertInventory,
  announcements, InsertAnnouncement,
  bonusPlans, InsertBonusPlan
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ============ User Functions ============

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod", "phone", "mpfNumber"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.companyId !== undefined) {
      values.companyId = user.companyId;
      updateSet.companyId = user.companyId;
    }
    if (user.hourlyRate !== undefined) {
      values.hourlyRate = user.hourlyRate;
      updateSet.hourlyRate = user.hourlyRate;
    }
    if (user.weeklyHourLimit !== undefined) {
      values.weeklyHourLimit = user.weeklyHourLimit;
      updateSet.weeklyHourLimit = user.weeklyHourLimit;
    }
    if (user.colorIndex !== undefined) {
      values.colorIndex = user.colorIndex;
      updateSet.colorIndex = user.colorIndex;
    }
    if (user.employmentType !== undefined) {
      values.employmentType = user.employmentType;
      updateSet.employmentType = user.employmentType;
    }
    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'owner';
      updateSet.role = 'owner';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUsersByCompany(companyId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(users).where(eq(users.companyId, companyId));
}

export async function updateUserRole(userId: number, role: "owner" | "manager" | "staff") {
  const db = await getDb();
  if (!db) return;
  
  await db.update(users).set({ role }).where(eq(users.id, userId));
}

// ============ Company Functions ============

export async function createCompany(company: InsertCompany) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.insert(companies).values(company);
  return result[0].insertId;
}

export async function getCompanyById(id: number) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.select().from(companies).where(eq(companies.id, id)).limit(1);
  return result[0] || null;
}

// ============ Shift Functions ============

export async function createShift(shift: InsertShift) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.insert(shifts).values(shift);
  return result[0].insertId;
}

export async function createShifts(shiftList: InsertShift[]) {
  const db = await getDb();
  if (!db) return;
  
  await db.insert(shifts).values(shiftList);
}

export async function getShiftsByCompany(companyId: number, startDate?: string, endDate?: string) {
  const db = await getDb();
  if (!db) return [];
  
  if (startDate && endDate) {
    return await db.select().from(shifts).where(
      and(
        eq(shifts.companyId, companyId),
        gte(shifts.date, startDate),
        lte(shifts.date, endDate)
      )
    );
  }
  
  return await db.select().from(shifts).where(eq(shifts.companyId, companyId));
}

export async function deleteShift(shiftId: number) {
  const db = await getDb();
  if (!db) return;
  
  await db.delete(shifts).where(eq(shifts.id, shiftId));
}

export async function deleteShiftsBySeries(seriesId: string) {
  const db = await getDb();
  if (!db) return;
  
  await db.delete(shifts).where(eq(shifts.seriesId, seriesId));
}

export async function deleteShiftsByDateAndUser(companyId: number, userId: number, dates: string[]) {
  const db = await getDb();
  if (!db) return;
  
  for (const date of dates) {
    await db.delete(shifts).where(
      and(
        eq(shifts.companyId, companyId),
        eq(shifts.userId, userId),
        eq(shifts.date, date)
      )
    );
  }
}

export async function getShiftsByUserAndDateRange(userId: number, startDate: string, endDate: string) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(shifts).where(
    and(
      eq(shifts.userId, userId),
      gte(shifts.date, startDate),
      lte(shifts.date, endDate)
    )
  );
}

// ============ Payroll Functions ============

export async function createPayroll(payroll: InsertPayroll) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.insert(payrolls).values(payroll);
  return result[0].insertId;
}

export async function getPayrollsByCompany(companyId: number, month?: string) {
  const db = await getDb();
  if (!db) return [];
  
  if (month) {
    return await db.select().from(payrolls).where(
      and(eq(payrolls.companyId, companyId), eq(payrolls.month, month))
    );
  }
  
  return await db.select().from(payrolls).where(eq(payrolls.companyId, companyId));
}

export async function getPayrollsByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(payrolls).where(eq(payrolls.userId, userId)).orderBy(desc(payrolls.month));
}

export async function getPayrollRecords(
  companyId: number,
  userId?: number,
  year?: number,
  month?: number
) {
  const db = await getDb();
  if (!db) return [];
  
  const conditions = [eq(payrolls.companyId, companyId)];
  
  if (userId) {
    conditions.push(eq(payrolls.userId, userId));
  }
  if (year) {
    conditions.push(eq(payrolls.year, year.toString()));
  }
  if (month) {
    conditions.push(eq(payrolls.month, month.toString()));
  }
  
  return await db.select().from(payrolls).where(and(...conditions)).orderBy(desc(payrolls.createdAt));
}

export async function getPayrollById(payrollId: number) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.select().from(payrolls).where(eq(payrolls.id, payrollId)).limit(1);
  return result.length > 0 ? result[0] : null;
}

// ============ Supplier Functions ============

export async function createSupplier(supplier: InsertSupplier) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.insert(suppliers).values(supplier);
  return result[0].insertId;
}

export async function getSuppliersByCompany(companyId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(suppliers).where(eq(suppliers.companyId, companyId));
}

export async function updateSupplier(id: number, data: Partial<InsertSupplier>) {
  const db = await getDb();
  if (!db) return;
  
  await db.update(suppliers).set(data).where(eq(suppliers.id, id));
}

export async function deleteSupplier(id: number) {
  const db = await getDb();
  if (!db) return;
  
  await db.delete(suppliers).where(eq(suppliers.id, id));
}

// ============ Inventory Functions ============

export async function createInventoryItem(item: InsertInventory) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.insert(inventory).values(item);
  return result[0].insertId;
}

export async function getInventoryByCompany(companyId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(inventory).where(eq(inventory.companyId, companyId));
}

export async function updateInventoryQuantity(id: number, quantity: string, updatedBy: number) {
  const db = await getDb();
  if (!db) return;
  
  await db.update(inventory).set({ quantity, updatedBy }).where(eq(inventory.id, id));
}

export async function deleteInventoryItem(id: number) {
  const db = await getDb();
  if (!db) return;
  
  await db.delete(inventory).where(eq(inventory.id, id));
}

export async function createInventory(item: InsertInventory) {
  return await createInventoryItem(item);
}

export async function getInventoryById(id: number) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.select().from(inventory).where(eq(inventory.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function updateInventory(id: number, data: Partial<InsertInventory>) {
  const db = await getDb();
  if (!db) return;
  
  await db.update(inventory).set(data).where(eq(inventory.id, id));
}

export async function deleteInventory(id: number) {
  return await deleteInventoryItem(id);
}

export async function getLowStockInventory(companyId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const items = await db.select().from(inventory).where(eq(inventory.companyId, companyId));
  
  return items.filter(item => {
    const qty = parseFloat(item.quantity || "0");
    const threshold = parseFloat(item.lowStockThreshold || "10");
    return qty <= threshold;
  });
}

export async function getSupplierById(id: number) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.select().from(suppliers).where(eq(suppliers.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

// ============ Announcement Functions ============

export async function createAnnouncement(announcement: InsertAnnouncement) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.insert(announcements).values(announcement);
  return result[0].insertId;
}

export async function getAnnouncementsByCompany(companyId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(announcements).where(eq(announcements.companyId, companyId)).orderBy(desc(announcements.createdAt));
}

export async function deleteAnnouncement(id: number) {
  const db = await getDb();
  if (!db) return;
  
  await db.delete(announcements).where(eq(announcements.id, id));
}

export async function getAnnouncementById(id: number) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.select().from(announcements).where(eq(announcements.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function updateAnnouncement(id: number, data: Partial<InsertAnnouncement>) {
  const db = await getDb();
  if (!db) return;
  
  await db.update(announcements).set(data).where(eq(announcements.id, id));
}

// ============ Bonus Plan Functions ============

export async function createBonusPlan(plan: InsertBonusPlan) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.insert(bonusPlans).values(plan);
  return result[0].insertId;
}

export async function getBonusPlansByCompany(companyId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(bonusPlans).where(eq(bonusPlans.companyId, companyId));
}

export async function updateBonusPlan(id: number, data: Partial<InsertBonusPlan>) {
  const db = await getDb();
  if (!db) return;
  
  await db.update(bonusPlans).set(data).where(eq(bonusPlans.id, id));
}

export async function deleteBonusPlan(id: number) {
  const db = await getDb();
  if (!db) return;
  
  await db.delete(bonusPlans).where(eq(bonusPlans.id, id));
}
