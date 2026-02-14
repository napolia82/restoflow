import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, boolean } from "drizzle-orm/mysql-core";

/**
 * 公司表 - 支援多店舖管理
 */
export const companies = mysqlTable("companies", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  industry: varchar("industry", { length: 100 }).default("餐飲業").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

/**
 * 用戶表 - 擴展支援餐飲業角色和薪酬資料
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  companyId: int("companyId"),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 20 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["owner", "manager", "staff"]).default("staff").notNull(),
  employmentType: mysqlEnum("employmentType", ["full_time", "part_time"]).default("part_time").notNull(),
  hourlyRate: decimal("hourlyRate", { precision: 10, scale: 2 }).default("0.00"),
  weeklyHourLimit: int("weeklyHourLimit").default(40),
  mpfNumber: varchar("mpfNumber", { length: 50 }),
  colorIndex: int("colorIndex").default(0), // 員工顏色索引 (0-9)
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

/**
 * 班次表 - 排更管理
 */
export const shifts = mysqlTable("shifts", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  userId: int("userId").notNull(),
  date: varchar("date", { length: 10 }).notNull(), // YYYY-MM-DD
  startTime: varchar("startTime", { length: 5 }).notNull(), // HH:MM
  endTime: varchar("endTime", { length: 5 }).notNull(), // HH:MM
  type: mysqlEnum("type", ["working", "leave"]).default("working").notNull(),
  status: mysqlEnum("status", ["pending", "approved", "rejected"]).default("approved").notNull(),
  seriesId: varchar("seriesId", { length: 100 }), // 連續班次系列ID
  createdBy: mysqlEnum("createdBy", ["manual", "ai", "batch"]).default("manual").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

/**
 * 薪酬記錄表
 */
export const payrolls = mysqlTable("payrolls", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  userId: int("userId").notNull(),
  year: varchar("year", { length: 4 }).notNull(), // YYYY
  month: varchar("month", { length: 2 }).notNull(), // MM (01-12)
  totalHours: varchar("totalHours", { length: 10 }).default("0.00"),
  baseSalary: varchar("baseSalary", { length: 20 }).default("0.00"),
  employeeMPF: varchar("employeeMPF", { length: 20 }).default("0.00"), // 僱員供款
  employerMPF: varchar("employerMPF", { length: 20 }).default("0.00"), // 僱主供款
  attendanceBonus: varchar("attendanceBonus", { length: 20 }).default("0.00"), // 勤工獎
  punctualityBonus: varchar("punctualityBonus", { length: 20 }).default("0.00"), // 準時獎勵
  totalBonus: varchar("totalBonus", { length: 20 }).default("0.00"), // 總獎金
  netSalary: varchar("netSalary", { length: 20 }).default("0.00"), // 實發薪酬
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

/**
 * 供應商表
 */
export const suppliers = mysqlTable("suppliers", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  contact: varchar("contact", { length: 100 }),
  phone: varchar("phone", { length: 20 }),
  email: varchar("email", { length: 320 }),
  products: text("products"), // JSON array of product names
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

/**
 * 食材庫存表
 */
export const inventory = mysqlTable("inventory", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  quantity: decimal("quantity", { precision: 10, scale: 2 }).default("0.00"),
  unit: varchar("unit", { length: 50 }).notNull(), // kg, L, 個, 包 etc.
  supplierId: int("supplierId"),
  costPerUnit: decimal("costPerUnit", { precision: 10, scale: 2 }).default("0.00"),
  lowStockThreshold: decimal("lowStockThreshold", { precision: 10, scale: 2 }).default("10.00"),
  lastUpdated: timestamp("lastUpdated").defaultNow().onUpdateNow().notNull(),
  updatedBy: int("updatedBy"), // user id
});

/**
 * 公告表
 */
export const announcements = mysqlTable("announcements", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  content: text("content").notNull(),
  priority: mysqlEnum("priority", ["low", "normal", "high"]).default("normal").notNull(),
  createdBy: int("createdBy").notNull(), // user id
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

/**
 * 獎金計劃表
 */
export const bonusPlans = mysqlTable("bonusPlans", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  type: mysqlEnum("type", ["attendance", "profit_sharing", "punctuality"]).notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).default("0.00"),
  criteria: text("criteria"), // JSON object with criteria details
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

// Type exports
export type Company = typeof companies.$inferSelect;
export type InsertCompany = typeof companies.$inferInsert;

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export type Shift = typeof shifts.$inferSelect;
export type InsertShift = typeof shifts.$inferInsert;

export type Payroll = typeof payrolls.$inferSelect;
export type InsertPayroll = typeof payrolls.$inferInsert;

export type Supplier = typeof suppliers.$inferSelect;
export type InsertSupplier = typeof suppliers.$inferInsert;

export type Inventory = typeof inventory.$inferSelect;
export type InsertInventory = typeof inventory.$inferInsert;

export type Announcement = typeof announcements.$inferSelect;
export type InsertAnnouncement = typeof announcements.$inferInsert;

export type BonusPlan = typeof bonusPlans.$inferSelect;
export type InsertBonusPlan = typeof bonusPlans.$inferInsert;
