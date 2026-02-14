import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import * as db from "../db";

export const shiftsRouter = router({
  // 獲取公司所有班次
  list: protectedProcedure
    .input(
      z.object({
        startDate: z.string().optional(),
        endDate: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      if (!ctx.user.companyId) {
        return [];
      }
      return await db.getShiftsByCompany(
        ctx.user.companyId,
        input.startDate,
        input.endDate
      );
    }),

  // 創建單個班次
  create: protectedProcedure
    .input(
      z.object({
        userId: z.number(),
        date: z.string(),
        startTime: z.string(),
        endTime: z.string(),
        type: z.enum(["working", "leave"]).default("working"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user.companyId) {
        throw new Error("用戶未關聯公司");
      }

      const shiftId = await db.createShift({
        companyId: ctx.user.companyId,
        userId: input.userId,
        date: input.date,
        startTime: input.startTime,
        endTime: input.endTime,
        type: input.type,
        createdBy: "manual",
      });

      return { success: true, shiftId };
    }),

  // 批量創建班次
  createBatch: protectedProcedure
    .input(
      z.object({
        userId: z.number(),
        dates: z.array(z.string()),
        startTime: z.string(),
        endTime: z.string(),
        repeatDays: z.array(z.number()).optional(), // 0-6 (Sunday-Saturday)
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user.companyId) {
        throw new Error("用戶未關聯公司");
      }

      // 生成系列 ID
      const seriesId = `series_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      const shifts = input.dates.map((date) => ({
        companyId: ctx.user.companyId!,
        userId: input.userId,
        date,
        startTime: input.startTime,
        endTime: input.endTime,
        type: "working" as const,
        seriesId,
        createdBy: "batch" as const,
      }));

      await db.createShifts(shifts);

      return { success: true, count: shifts.length, seriesId };
    }),

  // 刪除單個班次
  delete: protectedProcedure
    .input(z.object({ shiftId: z.number() }))
    .mutation(async ({ input }) => {
      await db.deleteShift(input.shiftId);
      return { success: true };
    }),

  // 刪除整個系列班次
  deleteSeries: protectedProcedure
    .input(z.object({ seriesId: z.string() }))
    .mutation(async ({ input }) => {
      await db.deleteShiftsBySeries(input.seriesId);
      return { success: true };
    }),

  // 批量刪除班次 (根據日期和用戶)
  deleteBatch: protectedProcedure
    .input(
      z.object({
        userId: z.number(),
        dates: z.array(z.string()),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user.companyId) {
        throw new Error("用戶未關聯公司");
      }

      await db.deleteShiftsByDateAndUser(
        ctx.user.companyId,
        input.userId,
        input.dates
      );

      return { success: true, count: input.dates.length };
    }),
});
