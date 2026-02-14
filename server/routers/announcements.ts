import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import * as db from "../db";

export const announcementsRouter = router({
  // 獲取公告列表
  list: protectedProcedure.query(async ({ ctx }) => {
    if (!ctx.user.companyId) {
      return [];
    }

    return await db.getAnnouncementsByCompany(ctx.user.companyId);
  }),

  // 新增公告
  create: protectedProcedure
    .input(
      z.object({
        title: z.string(),
        content: z.string(),
        priority: z.enum(["low", "normal", "high"]).default("normal"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user.companyId) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "用戶未關聯公司",
        });
      }

      // 只有老闆和經理可以發布公告
      if (ctx.user.role === "staff") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "只有老闆和經理可以發布公告",
        });
      }

      const announcementId = await db.createAnnouncement({
        companyId: ctx.user.companyId,
        title: input.title,
        content: input.content,
        priority: input.priority,
        createdBy: ctx.user.id,
      });

      return {
        success: true,
        announcementId,
      };
    }),

  // 更新公告
  update: protectedProcedure
    .input(
      z.object({
        announcementId: z.number(),
        title: z.string().optional(),
        content: z.string().optional(),
        priority: z.enum(["low", "normal", "high"]).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user.companyId) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "用戶未關聯公司",
        });
      }

      // 只有老闆和經理可以更新公告
      if (ctx.user.role === "staff") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "只有老闆和經理可以更新公告",
        });
      }

      // 檢查公告是否屬於該公司
      const announcement = await db.getAnnouncementById(input.announcementId);
      if (!announcement || announcement.companyId !== ctx.user.companyId) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "找不到該公告",
        });
      }

      await db.updateAnnouncement(input.announcementId, {
        title: input.title,
        content: input.content,
        priority: input.priority,
      });

      return {
        success: true,
      };
    }),

  // 刪除公告
  delete: protectedProcedure
    .input(z.object({ announcementId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user.companyId) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "用戶未關聯公司",
        });
      }

      // 只有老闆和經理可以刪除公告
      if (ctx.user.role === "staff") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "只有老闆和經理可以刪除公告",
        });
      }

      // 檢查公告是否屬於該公司
      const announcement = await db.getAnnouncementById(input.announcementId);
      if (!announcement || announcement.companyId !== ctx.user.companyId) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "找不到該公告",
        });
      }

      await db.deleteAnnouncement(input.announcementId);

      return {
        success: true,
      };
    }),

  // 獲取單個公告詳情
  get: protectedProcedure
    .input(z.object({ announcementId: z.number() }))
    .query(async ({ ctx, input }) => {
      if (!ctx.user.companyId) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "用戶未關聯公司",
        });
      }

      const announcement = await db.getAnnouncementById(input.announcementId);
      if (!announcement || announcement.companyId !== ctx.user.companyId) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "找不到該公告",
        });
      }

      return announcement;
    }),
});
