import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import * as db from "../db";

export const payrollRouter = router({
  // 計算指定月份的薪酬
  calculate: protectedProcedure
    .input(
      z.object({
        userId: z.number(),
        year: z.number(),
        month: z.number(), // 1-12
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user.companyId) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "用戶未關聯公司",
        });
      }

      // 獲取用戶資料
      const allUsers = await db.getUsersByCompany(ctx.user.companyId);
      const targetUser = allUsers.find(u => u.id === input.userId);
      if (!targetUser || targetUser.companyId !== ctx.user.companyId) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "找不到該員工",
        });
      }

      // 計算該月份的日期範圍
      const startDate = new Date(input.year, input.month - 1, 1);
      const endDate = new Date(input.year, input.month, 0);
      const startDateStr = startDate.toISOString().split("T")[0];
      const endDateStr = endDate.toISOString().split("T")[0];

      // 獲取該月份的所有班次
      const shifts = await db.getShiftsByUserAndDateRange(
        input.userId,
        startDateStr!,
        endDateStr!
      );

      // 計算總工時
      let totalHours = 0;
      for (const shift of shifts) {
        if (shift.type === "working") {
          const [startHour, startMin] = shift.startTime.split(":").map(Number);
          const [endHour, endMin] = shift.endTime.split(":").map(Number);
          const hours =
            endHour! +
            endMin! / 60 -
            (startHour! + startMin! / 60);
          totalHours += hours;
        }
      }

      // 計算基本薪酬
      const hourlyRate = parseFloat(targetUser.hourlyRate || "0");
      const baseSalary = totalHours * hourlyRate;

      // 計算強積金 (假設月薪超過 HKD 7,100 才需要供款)
      // 僱員供款: 5%
      // 僱主供款: 5%
      let employeeMPF = 0;
      let employerMPF = 0;

      if (baseSalary >= 7100) {
        employeeMPF = Math.min(baseSalary * 0.05, 1500); // 最高 HKD 1,500
        employerMPF = Math.min(baseSalary * 0.05, 1500);
      }

      // 計算獎金 (這裡先用簡單邏輯,實際可以更複雜)
      // 勤工獎: 如果該月工時超過目標,給予獎金
      let attendanceBonus = 0;
      const weeklyLimit = targetUser.weeklyHourLimit || 40;
      const monthlyTarget = (weeklyLimit * 52) / 12; // 年度工時 / 12 個月
      if (totalHours >= monthlyTarget) {
        attendanceBonus = 500; // HKD 500 勤工獎
      }

      // 準時獎勵: 假設沒有遲到記錄 (這裡簡化處理)
      const punctualityBonus = 200; // HKD 200

      const totalBonus = attendanceBonus + punctualityBonus;

      // 計算實發薪酬
      const netSalary = baseSalary - employeeMPF + totalBonus;

      // 保存薪酬記錄
      const payrollId = await db.createPayroll({
        userId: input.userId,
        companyId: ctx.user.companyId,
        year: input.year.toString(),
        month: input.month.toString(),
        totalHours: totalHours.toFixed(2),
        baseSalary: baseSalary.toFixed(2),
        employeeMPF: employeeMPF.toFixed(2),
        employerMPF: employerMPF.toFixed(2),
        attendanceBonus: attendanceBonus.toFixed(2),
        punctualityBonus: punctualityBonus.toFixed(2),
        totalBonus: totalBonus.toFixed(2),
        netSalary: netSalary.toFixed(2),
      });

      return {
        success: true,
        payrollId,
        data: {
          totalHours: totalHours.toFixed(2),
          baseSalary: baseSalary.toFixed(2),
          employeeMPF: employeeMPF.toFixed(2),
          employerMPF: employerMPF.toFixed(2),
          attendanceBonus: attendanceBonus.toFixed(2),
          punctualityBonus: punctualityBonus.toFixed(2),
          totalBonus: totalBonus.toFixed(2),
          netSalary: netSalary.toFixed(2),
        },
      };
    }),

  // 獲取薪酬列表
  list: protectedProcedure
    .input(
      z.object({
        userId: z.number().optional(),
        year: z.number().optional(),
        month: z.number().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      if (!ctx.user.companyId) {
        return [];
      }

      // 如果是普通員工,只能查看自己的薪酬
      const userId =
        ctx.user.role === "staff" ? ctx.user.id : input.userId;

      return await db.getPayrollRecords(
        ctx.user.companyId,
        userId,
        input.year,
        input.month
      );
    }),

  // 獲取單筆薪酬詳情
  getById: protectedProcedure
    .input(z.object({ payrollId: z.number() }))
    .query(async ({ ctx, input }) => {
      const payroll = await db.getPayrollById(input.payrollId);

      if (!payroll) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "找不到該薪酬記錄",
        });
      }

      // 權限檢查
      if (
        ctx.user.role === "staff" &&
        payroll.userId !== ctx.user.id
      ) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "無權查看此薪酬記錄",
        });
      }

      if (payroll.companyId !== ctx.user.companyId) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "無權查看此薪酬記錄",
        });
      }

      return payroll;
    }),

  // 批量計算薪酬 (老闆/經理)
  batchCalculate: protectedProcedure
    .input(
      z.object({
        year: z.number(),
        month: z.number(),
        userIds: z.array(z.number()).optional(), // 如果不提供,計算所有員工
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user.companyId) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "用戶未關聯公司",
        });
      }

      // 只有老闆和經理可以批量計算
      if (ctx.user.role === "staff") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "只有老闆和經理可以批量計算薪酬",
        });
      }

      // 獲取要計算的員工列表
      let users;
      if (input.userIds && input.userIds.length > 0) {
        const allUsers = await db.getUsersByCompany(ctx.user.companyId);
        users = allUsers.filter(u => input.userIds!.includes(u.id));
      } else {
        users = await db.getUsersByCompany(ctx.user.companyId);
      }

      const results = [];
      for (const user of users) {
        if (!user) continue;

        try {
          // 計算該月份的日期範圍
          const startDate = new Date(input.year, input.month - 1, 1);
          const endDate = new Date(input.year, input.month, 0);
          const startDateStr = startDate.toISOString().split("T")[0];
          const endDateStr = endDate.toISOString().split("T")[0];

          // 獲取該月份的所有班次
          const shifts = await db.getShiftsByUserAndDateRange(
            user.id,
            startDateStr!,
            endDateStr!
          );

          // 計算總工時
          let totalHours = 0;
          for (const shift of shifts) {
            if (shift.type === "working") {
              const [startHour, startMin] = shift.startTime
                .split(":")
                .map(Number);
              const [endHour, endMin] = shift.endTime.split(":").map(Number);
              const hours =
                endHour! +
                endMin! / 60 -
                (startHour! + startMin! / 60);
              totalHours += hours;
            }
          }

          // 計算基本薪酬
          const hourlyRate = parseFloat(user.hourlyRate || "0");
          const baseSalary = totalHours * hourlyRate;

          // 計算強積金
          let employeeMPF = 0;
          let employerMPF = 0;
          if (baseSalary >= 7100) {
            employeeMPF = Math.min(baseSalary * 0.05, 1500);
            employerMPF = Math.min(baseSalary * 0.05, 1500);
          }

          // 計算獎金
          let attendanceBonus = 0;
          const weeklyLimit = user.weeklyHourLimit || 40;
          const monthlyTarget = (weeklyLimit * 52) / 12;
          if (totalHours >= monthlyTarget) {
            attendanceBonus = 500;
          }
          const punctualityBonus = 200;
          const totalBonus = attendanceBonus + punctualityBonus;

          // 計算實發薪酬
          const netSalary = baseSalary - employeeMPF + totalBonus;

          // 保存薪酬記錄
          await db.createPayroll({
            userId: user.id,
            companyId: ctx.user.companyId,
            year: input.year.toString(),
            month: input.month.toString(),
            totalHours: totalHours.toString(),
            baseSalary: baseSalary.toFixed(2),
            employeeMPF: employeeMPF.toFixed(2),
            employerMPF: employerMPF.toFixed(2),
            attendanceBonus: attendanceBonus.toFixed(2),
            punctualityBonus: punctualityBonus.toFixed(2),
            totalBonus: totalBonus.toFixed(2),
            netSalary: netSalary.toFixed(2),
          });

          results.push({
            userId: user.id,
            userName: user.name,
            success: true,
          });
        } catch (error) {
          results.push({
            userId: user.id,
            userName: user.name,
            success: false,
            error: error instanceof Error ? error.message : "未知錯誤",
          });
        }
      }

      return {
        success: true,
        count: results.filter((r) => r.success).length,
        total: results.length,
        results,
      };
    }),
});
