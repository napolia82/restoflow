import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { shiftsRouter } from "./routers/shifts";
import { usersRouter } from "./routers/users";
import { payrollRouter } from "./routers/payroll";
import { inventoryRouter, supplierRouter } from "./routers/inventory";
import { reportsRouter } from "./routers/reports";
import { announcementsRouter } from "./routers/announcements";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Feature routers
  shifts: shiftsRouter,
  users: usersRouter,
  payroll: payrollRouter,
  inventory: inventoryRouter,
  suppliers: supplierRouter,
  reports: reportsRouter,
  announcements: announcementsRouter,
});

export type AppRouter = typeof appRouter;
