import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createTestContext(companyId: number = 1): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    companyId,
    email: "test@example.com",
    name: "Test User",
    phone: null,
    loginMethod: "manus",
    role: "owner",
    employmentType: "full_time",
    hourlyRate: "100.00",
    weeklyHourLimit: 40,
    mpfNumber: null,
    colorIndex: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };

  return ctx;
}

describe("shifts router", () => {
  it("should list shifts for authenticated user", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.shifts.list({});

    expect(Array.isArray(result)).toBe(true);
  });

  it("should return empty array if user has no company", async () => {
    const ctx = createTestContext();
    ctx.user!.companyId = null;
    const caller = appRouter.createCaller(ctx);

    const result = await caller.shifts.list({});

    expect(result).toEqual([]);
  });

  it("should create a shift successfully", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.shifts.create({
      userId: 1,
      date: "2026-03-01",
      startTime: "09:00",
      endTime: "18:00",
      type: "working",
    });

    expect(result.success).toBe(true);
    expect(result.shiftId).toBeDefined();
  });

  it("should throw error when creating shift without company", async () => {
    const ctx = createTestContext();
    ctx.user!.companyId = null;
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.shifts.create({
        userId: 1,
        date: "2026-03-01",
        startTime: "09:00",
        endTime: "18:00",
        type: "working",
      })
    ).rejects.toThrow("用戶未關聯公司");
  });

  it("should create batch shifts with series ID", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.shifts.createBatch({
      userId: 1,
      dates: ["2026-03-01", "2026-03-02", "2026-03-03"],
      startTime: "09:00",
      endTime: "18:00",
    });

    expect(result.success).toBe(true);
    expect(result.count).toBe(3);
    expect(result.seriesId).toBeDefined();
    expect(result.seriesId).toMatch(/^series_/);
  });

  it("should delete a shift successfully", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.shifts.delete({ shiftId: 1 });

    expect(result.success).toBe(true);
  });

  it("should delete series shifts successfully", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.shifts.deleteSeries({
      seriesId: "series_test_123",
    });

    expect(result.success).toBe(true);
  });

  it("should delete batch shifts successfully", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.shifts.deleteBatch({
      userId: 1,
      dates: ["2026-03-01", "2026-03-02"],
    });

    expect(result.success).toBe(true);
    expect(result.count).toBe(2);
  });
});

describe("users router", () => {
  it("should list users for authenticated user", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.users.list();

    expect(Array.isArray(result)).toBe(true);
  });

  it("should return current user info", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.users.me();

    expect(result.id).toBe(1);
    expect(result.name).toBe("Test User");
  });

  it("should update user role when owner", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.users.updateRole({
      userId: 2,
      role: "manager",
    });

    expect(result.success).toBe(true);
  });

  it("should throw error when non-owner tries to update role", async () => {
    const ctx = createTestContext();
    ctx.user!.role = "staff";
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.users.updateRole({
        userId: 2,
        role: "manager",
      })
    ).rejects.toThrow("只有老闆可以更改用戶角色");
  });
});
