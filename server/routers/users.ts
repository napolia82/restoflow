import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import * as db from "../db";

export const usersRouter = router({
  // 獲取公司所有員工
  list: protectedProcedure.query(async ({ ctx }) => {
    if (!ctx.user.companyId) {
      return [];
    }
    return await db.getUsersByCompany(ctx.user.companyId);
  }),

  // 獲取當前用戶資料
  me: protectedProcedure.query(async ({ ctx }) => {
    return ctx.user;
  }),

  // 更新用戶角色 (僅老闆可用)
  updateRole: protectedProcedure
    .input(
      z.object({
        userId: z.number(),
        role: z.enum(["owner", "manager", "staff"]),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // 檢查權限
      if (ctx.user.role !== "owner") {
        throw new Error("只有老闆可以更改用戶角色");
      }

      await db.updateUserRole(input.userId, input.role);
      return { success: true };
    }),
});
