import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import * as db from "../db";

export const reportsRouter = router({
  // 獲取每月財務報表
  monthly: protectedProcedure
    .input(
      z.object({
        year: z.number(),
        month: z.number(),
      })
    )
    .query(async ({ ctx, input }) => {
      if (!ctx.user.companyId) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "用戶未關聯公司",
        });
      }

      // 只有老闆和經理可以查看財務報表
      if (ctx.user.role === "staff") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "只有老闆和經理可以查看財務報表",
        });
      }

      // 獲取該月份的薪酬記錄
      const payrolls = await db.getPayrollRecords(
        ctx.user.companyId,
        undefined,
        input.year,
        input.month
      );

      // 計算員工成本
      let totalEmployeeCost = 0;
      let totalMPFEmployer = 0;
      let totalBonus = 0;

      for (const payroll of payrolls) {
        totalEmployeeCost += parseFloat(payroll.baseSalary || "0");
        totalMPFEmployer += parseFloat(payroll.employerMPF || "0");
        totalBonus += parseFloat(payroll.totalBonus || "0");
      }

      // 獲取食材成本 (假設有記錄食材使用的功能,這裡先簡化)
      const inventoryItems = await db.getInventoryByCompany(ctx.user.companyId);
      let totalInventoryCost = 0;
      for (const item of inventoryItems) {
        const qty = parseFloat(item.quantity || "0");
        const cost = parseFloat(item.costPerUnit || "0");
        totalInventoryCost += qty * cost;
      }

      // 店舖營運成本 (這裡可以從其他表獲取,暫時用固定值示例)
      const operatingCost = 10000; // HKD 10,000 (租金、水電等)

      // 總支出
      const totalExpenses =
        totalEmployeeCost +
        totalMPFEmployer +
        totalBonus +
        totalInventoryCost +
        operatingCost;

      return {
        year: input.year,
        month: input.month,
        employeeCost: {
          baseSalary: totalEmployeeCost.toFixed(2),
          mpfEmployer: totalMPFEmployer.toFixed(2),
          bonus: totalBonus.toFixed(2),
          total: (totalEmployeeCost + totalMPFEmployer + totalBonus).toFixed(2),
        },
        inventoryCost: totalInventoryCost.toFixed(2),
        operatingCost: operatingCost.toFixed(2),
        totalExpenses: totalExpenses.toFixed(2),
        employeeCount: payrolls.length,
      };
    }),

  // 獲取年度對比數據
  yearlyComparison: protectedProcedure
    .input(z.object({ year: z.number() }))
    .query(async ({ ctx, input }) => {
      if (!ctx.user.companyId) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "用戶未關聯公司",
        });
      }

      // 只有老闆和經理可以查看財務報表
      if (ctx.user.role === "staff") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "只有老闆和經理可以查看財務報表",
        });
      }

      const monthlyData = [];

      for (let month = 1; month <= 12; month++) {
        // 獲取該月份的薪酬記錄
        const payrolls = await db.getPayrollRecords(
          ctx.user.companyId,
          undefined,
          input.year,
          month
        );

        let totalEmployeeCost = 0;
        for (const payroll of payrolls) {
          totalEmployeeCost +=
            parseFloat(payroll.baseSalary || "0") +
            parseFloat(payroll.employerMPF || "0") +
            parseFloat(payroll.totalBonus || "0");
        }

        monthlyData.push({
          month,
          employeeCost: totalEmployeeCost.toFixed(2),
          employeeCount: payrolls.length,
        });
      }

      return {
        year: input.year,
        monthlyData,
      };
    }),

  // 獲取成本分析數據
  costAnalysis: protectedProcedure
    .input(
      z.object({
        year: z.number(),
        month: z.number(),
      })
    )
    .query(async ({ ctx, input }) => {
      if (!ctx.user.companyId) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "用戶未關聯公司",
        });
      }

      // 只有老闆和經理可以查看財務報表
      if (ctx.user.role === "staff") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "只有老闆和經理可以查看財務報表",
        });
      }

      // 獲取該月份的薪酬記錄
      const payrolls = await db.getPayrollRecords(
        ctx.user.companyId,
        undefined,
        input.year,
        input.month
      );

      // 計算各項成本
      let totalEmployeeCost = 0;
      let totalMPFEmployer = 0;
      let totalBonus = 0;

      for (const payroll of payrolls) {
        totalEmployeeCost += parseFloat(payroll.baseSalary || "0");
        totalMPFEmployer += parseFloat(payroll.employerMPF || "0");
        totalBonus += parseFloat(payroll.totalBonus || "0");
      }

      const inventoryItems = await db.getInventoryByCompany(ctx.user.companyId);
      let totalInventoryCost = 0;
      for (const item of inventoryItems) {
        const qty = parseFloat(item.quantity || "0");
        const cost = parseFloat(item.costPerUnit || "0");
        totalInventoryCost += qty * cost;
      }

      const operatingCost = 10000;

      const totalCost =
        totalEmployeeCost +
        totalMPFEmployer +
        totalBonus +
        totalInventoryCost +
        operatingCost;

      return {
        categories: [
          {
            name: "員工薪酬",
            amount: totalEmployeeCost.toFixed(2),
            percentage: ((totalEmployeeCost / totalCost) * 100).toFixed(1),
          },
          {
            name: "強積金(僱主)",
            amount: totalMPFEmployer.toFixed(2),
            percentage: ((totalMPFEmployer / totalCost) * 100).toFixed(1),
          },
          {
            name: "員工獎金",
            amount: totalBonus.toFixed(2),
            percentage: ((totalBonus / totalCost) * 100).toFixed(1),
          },
          {
            name: "食材成本",
            amount: totalInventoryCost.toFixed(2),
            percentage: ((totalInventoryCost / totalCost) * 100).toFixed(1),
          },
          {
            name: "營運成本",
            amount: operatingCost.toFixed(2),
            percentage: ((operatingCost / totalCost) * 100).toFixed(1),
          },
        ],
        totalCost: totalCost.toFixed(2),
      };
    }),

  // 獲取員工成本明細
  employeeCostDetail: protectedProcedure
    .input(
      z.object({
        year: z.number(),
        month: z.number(),
      })
    )
    .query(async ({ ctx, input }) => {
      if (!ctx.user.companyId) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "用戶未關聯公司",
        });
      }

      // 只有老闆和經理可以查看財務報表
      if (ctx.user.role === "staff") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "只有老闆和經理可以查看財務報表",
        });
      }

      // 獲取該月份的薪酬記錄
      const payrolls = await db.getPayrollRecords(
        ctx.user.companyId,
        undefined,
        input.year,
        input.month
      );

      // 獲取所有員工資料
      const users = await db.getUsersByCompany(ctx.user.companyId);

      const details = payrolls.map((payroll) => {
        const user = users.find((u) => u.id === payroll.userId);
        const totalCost =
          parseFloat(payroll.baseSalary || "0") +
          parseFloat(payroll.employerMPF || "0") +
          parseFloat(payroll.totalBonus || "0");

        return {
          userId: payroll.userId,
          userName: user?.name || "未知",
          employmentType: user?.employmentType || "unknown",
          totalHours: payroll.totalHours || "0",
          baseSalary: payroll.baseSalary || "0",
          employerMPF: payroll.employerMPF || "0",
          bonus: payroll.totalBonus || "0",
          totalCost: totalCost.toFixed(2),
        };
      });

      return {
        year: input.year,
        month: input.month,
        details,
      };
    }),
});
