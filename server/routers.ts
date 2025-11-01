import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { TRPCError } from "@trpc/server";

// Helper to check if user is admin
function requireAdmin(ctx: any) {
  if (ctx.user?.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }
}

export const appRouter = router({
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

  // ============ Trucks Router ============
  trucks: router({
    list: publicProcedure.query(async () => {
      return db.getAllTrucks();
    }),

    get: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getTruckById(input.id);
      }),

    create: protectedProcedure
      .input(z.object({
        licensePlate: z.string(),
        truckType: z.string(),
        status: z.enum(["active", "maintenance", "stopped"]).default("active"),
        purchaseDate: z.date().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        requireAdmin(ctx);
        const result = await db.createTruck(input);
        await db.createAuditLog({
          userId: ctx.user.id,
          action: "CREATE",
          modelName: "Truck",
          changeDetails: JSON.stringify(input),
        });
        return result;
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        licensePlate: z.string().optional(),
        truckType: z.string().optional(),
        status: z.enum(["active", "maintenance", "stopped"]).optional(),
        currentDriverId: z.number().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        requireAdmin(ctx);
        const { id, ...data } = input;
        const result = await db.updateTruck(id, data);
        await db.createAuditLog({
          userId: ctx.user.id,
          action: "UPDATE",
          modelName: "Truck",
          objectId: id,
          changeDetails: JSON.stringify(data),
        });
        return result;
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        requireAdmin(ctx);
        const result = await db.deleteTruck(input.id);
        await db.createAuditLog({
          userId: ctx.user.id,
          action: "DELETE",
          modelName: "Truck",
          objectId: input.id,
        });
        return result;
      }),
  }),

  // ============ Drivers Router ============
  drivers: router({
    list: publicProcedure.query(async () => {
      return db.getAllDrivers();
    }),

    get: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getDriverById(input.id);
      }),

    create: protectedProcedure
      .input(z.object({
        name: z.string(),
        phoneNumber: z.string(),
        status: z.enum(["available", "on_trip", "on_leave"]).default("available"),
      }))
      .mutation(async ({ input, ctx }) => {
        requireAdmin(ctx);
        const result = await db.createDriver(input);
        await db.createAuditLog({
          userId: ctx.user.id,
          action: "CREATE",
          modelName: "Driver",
          changeDetails: JSON.stringify(input),
        });
        return result;
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        phoneNumber: z.string().optional(),
        status: z.enum(["available", "on_trip", "on_leave"]).optional(),
        linkedTruckId: z.number().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        requireAdmin(ctx);
        const { id, ...data } = input;
        const result = await db.updateDriver(id, data);
        await db.createAuditLog({
          userId: ctx.user.id,
          action: "UPDATE",
          modelName: "Driver",
          objectId: id,
          changeDetails: JSON.stringify(data),
        });
        return result;
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        requireAdmin(ctx);
        const result = await db.deleteDriver(input.id);
        await db.createAuditLog({
          userId: ctx.user.id,
          action: "DELETE",
          modelName: "Driver",
          objectId: input.id,
        });
        return result;
      }),

    getLedger: publicProcedure
      .input(z.object({ driverId: z.number() }))
      .query(async ({ input }) => {
        return db.getDriverLedger(input.driverId);
      }),

    getBalance: publicProcedure
      .input(z.object({ driverId: z.number() }))
      .query(async ({ input }) => {
        return db.getDriverBalance(input.driverId);
      }),
  }),

  // ============ Shipments Router ============
  shipments: router({
    list: publicProcedure.query(async () => {
      return db.getAllShipments();
    }),

    get: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getShipmentById(input.id);
      }),

    create: protectedProcedure
      .input(z.object({
        shipmentNumber: z.string(),
        originCity: z.string(),
        destinationCity: z.string(),
        truckId: z.number(),
        driverId: z.number(),
        loadDate: z.date(),
        transportCost: z.string(),
        revenue: z.string(),
      }))
      .mutation(async ({ input, ctx }) => {
        const transportCost = parseFloat(input.transportCost);
        const revenue = parseFloat(input.revenue);
        const netProfit = revenue - transportCost;

        const result = await db.createShipment({
          ...input,
          transportCost: transportCost.toString() as any,
          revenue: revenue.toString() as any,
          netProfit: netProfit.toString() as any,
        });

        await db.createAuditLog({
          userId: ctx.user.id,
          action: "CREATE",
          modelName: "Shipment",
          changeDetails: JSON.stringify(input),
        });

        return result;
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["in_progress", "arrived", "canceled"]).optional(),
        arrivalDate: z.date().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const { id, ...data } = input;
        const result = await db.updateShipment(id, data);
        await db.createAuditLog({
          userId: ctx.user.id,
          action: "UPDATE",
          modelName: "Shipment",
          objectId: id,
          changeDetails: JSON.stringify(data),
        });
        return result;
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        requireAdmin(ctx);
        const result = await db.deleteShipment(input.id);
        await db.createAuditLog({
          userId: ctx.user.id,
          action: "DELETE",
          modelName: "Shipment",
          objectId: input.id,
        });
        return result;
      }),
  }),

  // ============ Maintenance Router ============
  maintenance: router({
    records: router({
      list: publicProcedure.query(async () => {
        return db.getAllMaintenanceRecords();
      }),

      byTruck: publicProcedure
        .input(z.object({ truckId: z.number() }))
        .query(async ({ input }) => {
          return db.getMaintenanceRecordsByTruck(input.truckId);
        }),

      create: protectedProcedure
        .input(z.object({
          truckId: z.number(),
          maintenanceType: z.string(),
          date: z.date(),
          cost: z.string(),
          workshop: z.string(),
          downtimeDays: z.number().default(0),
          notes: z.string().optional(),
        }))
        .mutation(async ({ input, ctx }) => {
          requireAdmin(ctx);
          const result = await db.createMaintenanceRecord({
            ...input,
            cost: parseFloat(input.cost).toString() as any,
          });
          await db.createAuditLog({
            userId: ctx.user.id,
            action: "CREATE",
            modelName: "MaintenanceRecord",
            changeDetails: JSON.stringify(input),
          });
          return result;
        }),

      update: protectedProcedure
        .input(z.object({
          id: z.number(),
          maintenanceType: z.string().optional(),
          cost: z.string().optional(),
          workshop: z.string().optional(),
          downtimeDays: z.number().optional(),
          notes: z.string().optional(),
        }))
        .mutation(async ({ input, ctx }) => {
          requireAdmin(ctx);
          const { id, ...data } = input;
          const result = await db.updateMaintenanceRecord(id, data);
          await db.createAuditLog({
            userId: ctx.user.id,
            action: "UPDATE",
            modelName: "MaintenanceRecord",
            objectId: id,
            changeDetails: JSON.stringify(data),
          });
          return result;
        }),

      delete: protectedProcedure
        .input(z.object({ id: z.number() }))
        .mutation(async ({ input, ctx }) => {
          requireAdmin(ctx);
          const result = await db.deleteMaintenanceRecord(input.id);
          await db.createAuditLog({
            userId: ctx.user.id,
            action: "DELETE",
            modelName: "MaintenanceRecord",
            objectId: input.id,
          });
          return result;
        }),
    }),

    alerts: router({
      byTruck: publicProcedure
        .input(z.object({ truckId: z.number() }))
        .query(async ({ input }) => {
          return db.getMaintenanceAlertsByTruck(input.truckId);
        }),

      create: protectedProcedure
        .input(z.object({
          truckId: z.number(),
          alertType: z.string(),
          dueDate: z.date(),
        }))
        .mutation(async ({ input, ctx }) => {
          requireAdmin(ctx);
          return db.createMaintenanceAlert(input);
        }),

      update: protectedProcedure
        .input(z.object({
          id: z.number(),
          isActive: z.boolean().optional(),
        }))
        .mutation(async ({ input, ctx }) => {
          requireAdmin(ctx);
          const { id, ...data } = input;
          return db.updateMaintenanceAlert(id, data);
        }),
    }),
  }),

  // ============ Reports Router ============
  reports: router({
    revenue: publicProcedure
      .input(z.object({
        startDate: z.date().optional(),
        endDate: z.date().optional(),
      }))
      .query(async ({ input }) => {
        return db.getTotalRevenue(input.startDate, input.endDate);
      }),

    costs: publicProcedure
      .input(z.object({
        startDate: z.date().optional(),
        endDate: z.date().optional(),
      }))
      .query(async ({ input }) => {
        return db.getTotalCosts(input.startDate, input.endDate);
      }),

    profit: publicProcedure
      .input(z.object({
        startDate: z.date().optional(),
        endDate: z.date().optional(),
      }))
      .query(async ({ input }) => {
        const revenue = await db.getTotalRevenue(input.startDate, input.endDate);
        const costs = await db.getTotalCosts(input.startDate, input.endDate);
        return revenue && costs ? revenue - costs : null;
      }),
  }),

  // ============ Audit Log Router ============
  auditLog: router({
    list: publicProcedure
      .input(z.object({ limit: z.number().default(100) }))
      .query(async ({ input }) => {
        return db.getAuditLogs(input.limit);
      }),

    byUser: publicProcedure
      .input(z.object({ userId: z.number() }))
      .query(async ({ input }) => {
        return db.getAuditLogsByUser(input.userId);
      }),
  }),
});

export type AppRouter = typeof appRouter;
