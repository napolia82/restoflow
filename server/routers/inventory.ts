import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import * as db from "../db";

export const inventoryRouter = router({
  // 獲取食材列表
  list: protectedProcedure.query(async ({ ctx }) => {
    if (!ctx.user.companyId) {
      return [];
    }

    return await db.getInventoryByCompany(ctx.user.companyId);
  }),

  // 新增食材
  create: protectedProcedure
    .input(
      z.object({
        name: z.string(),
        quantity: z.string(),
        unit: z.string(),
        supplierId: z.number().optional(),
        costPerUnit: z.string().optional(),
        lowStockThreshold: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user.companyId) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "用戶未關聯公司",
        });
      }

      // 只有老闆和經理可以新增食材
      if (ctx.user.role === "staff") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "只有老闆和經理可以新增食材",
        });
      }

      const inventoryId = await db.createInventory({
        companyId: ctx.user.companyId,
        name: input.name,
        quantity: input.quantity,
        unit: input.unit,
        supplierId: input.supplierId,
        costPerUnit: input.costPerUnit || "0.00",
        lowStockThreshold: input.lowStockThreshold || "10.00",
        updatedBy: ctx.user.id,
      });

      return {
        success: true,
        inventoryId,
      };
    }),

  // 更新食材數量 (員工可以更新)
  updateQuantity: protectedProcedure
    .input(
      z.object({
        inventoryId: z.number(),
        quantity: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user.companyId) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "用戶未關聯公司",
        });
      }

      // 檢查食材是否屬於該公司
      const item = await db.getInventoryById(input.inventoryId);
      if (!item || item.companyId !== ctx.user.companyId) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "找不到該食材",
        });
      }

      await db.updateInventoryQuantity(
        input.inventoryId,
        input.quantity,
        ctx.user.id
      );

      return {
        success: true,
      };
    }),

  // 更新食材資料 (老闆/經理)
  update: protectedProcedure
    .input(
      z.object({
        inventoryId: z.number(),
        name: z.string().optional(),
        unit: z.string().optional(),
        supplierId: z.number().optional(),
        costPerUnit: z.string().optional(),
        lowStockThreshold: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user.companyId) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "用戶未關聯公司",
        });
      }

      // 只有老闆和經理可以更新食材資料
      if (ctx.user.role === "staff") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "只有老闆和經理可以更新食材資料",
        });
      }

      // 檢查食材是否屬於該公司
      const item = await db.getInventoryById(input.inventoryId);
      if (!item || item.companyId !== ctx.user.companyId) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "找不到該食材",
        });
      }

      await db.updateInventory(input.inventoryId, {
        name: input.name,
        unit: input.unit,
        supplierId: input.supplierId,
        costPerUnit: input.costPerUnit,
        lowStockThreshold: input.lowStockThreshold,
        updatedBy: ctx.user.id,
      });

      return {
        success: true,
      };
    }),

  // 刪除食材 (老闆/經理)
  delete: protectedProcedure
    .input(z.object({ inventoryId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user.companyId) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "用戶未關聯公司",
        });
      }

      // 只有老闆和經理可以刪除食材
      if (ctx.user.role === "staff") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "只有老闆和經理可以刪除食材",
        });
      }

      // 檢查食材是否屬於該公司
      const item = await db.getInventoryById(input.inventoryId);
      if (!item || item.companyId !== ctx.user.companyId) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "找不到該食材",
        });
      }

      await db.deleteInventory(input.inventoryId);

      return {
        success: true,
      };
    }),

  // 獲取低庫存警告
  lowStock: protectedProcedure.query(async ({ ctx }) => {
    if (!ctx.user.companyId) {
      return [];
    }

    return await db.getLowStockInventory(ctx.user.companyId);
  }),
});

export const supplierRouter = router({
  // 獲取供應商列表
  list: protectedProcedure.query(async ({ ctx }) => {
    if (!ctx.user.companyId) {
      return [];
    }

    // 只有老闆和經理可以查看供應商列表
    if (ctx.user.role === "staff") {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: "只有老闆和經理可以查看供應商列表",
      });
    }

    return await db.getSuppliersByCompany(ctx.user.companyId);
  }),

  // 新增供應商
  create: protectedProcedure
    .input(
      z.object({
        name: z.string(),
        contact: z.string().optional(),
        phone: z.string().optional(),
        email: z.string().optional(),
        products: z.string().optional(), // JSON string
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user.companyId) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "用戶未關聯公司",
        });
      }

      // 只有老闆和經理可以新增供應商
      if (ctx.user.role === "staff") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "只有老闆和經理可以新增供應商",
        });
      }

      const supplierId = await db.createSupplier({
        companyId: ctx.user.companyId,
        name: input.name,
        contact: input.contact,
        phone: input.phone,
        email: input.email,
        products: input.products,
      });

      return {
        success: true,
        supplierId,
      };
    }),

  // 更新供應商
  update: protectedProcedure
    .input(
      z.object({
        supplierId: z.number(),
        name: z.string().optional(),
        contact: z.string().optional(),
        phone: z.string().optional(),
        email: z.string().optional(),
        products: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user.companyId) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "用戶未關聯公司",
        });
      }

      // 只有老闆和經理可以更新供應商
      if (ctx.user.role === "staff") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "只有老闆和經理可以更新供應商",
        });
      }

      // 檢查供應商是否屬於該公司
      const supplier = await db.getSupplierById(input.supplierId);
      if (!supplier || supplier.companyId !== ctx.user.companyId) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "找不到該供應商",
        });
      }

      await db.updateSupplier(input.supplierId, {
        name: input.name,
        contact: input.contact,
        phone: input.phone,
        email: input.email,
        products: input.products,
      });

      return {
        success: true,
      };
    }),

  // 刪除供應商
  delete: protectedProcedure
    .input(z.object({ supplierId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user.companyId) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "用戶未關聯公司",
        });
      }

      // 只有老闆和經理可以刪除供應商
      if (ctx.user.role === "staff") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "只有老闆和經理可以刪除供應商",
        });
      }

      // 檢查供應商是否屬於該公司
      const supplier = await db.getSupplierById(input.supplierId);
      if (!supplier || supplier.companyId !== ctx.user.companyId) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "找不到該供應商",
        });
      }

      await db.deleteSupplier(input.supplierId);

      return {
        success: true,
      };
    }),
});
