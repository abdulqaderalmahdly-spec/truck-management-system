import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, boolean, datetime } from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin", "employee", "monitor"]).default("user").notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ============ Trucks Table ============
export const trucks = mysqlTable("trucks", {
  id: int("id").autoincrement().primaryKey(),
  licensePlate: varchar("licensePlate", { length: 50 }).notNull().unique(),
  truckType: varchar("truckType", { length: 100 }).notNull(),
  status: mysqlEnum("status", ["active", "maintenance", "stopped"]).default("active").notNull(),
  purchaseDate: datetime("purchaseDate"),
  currentDriverId: int("currentDriverId"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Truck = typeof trucks.$inferSelect;
export type InsertTruck = typeof trucks.$inferInsert;

// ============ Drivers Table ============
export const drivers = mysqlTable("drivers", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 150 }).notNull(),
  phoneNumber: varchar("phoneNumber", { length: 20 }).notNull(),
  status: mysqlEnum("status", ["available", "on_trip", "on_leave"]).default("available").notNull(),
  linkedTruckId: int("linkedTruckId"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Driver = typeof drivers.$inferSelect;
export type InsertDriver = typeof drivers.$inferInsert;

// ============ Driver Ledger (Account) Table ============
export const driverLedger = mysqlTable("driverLedger", {
  id: int("id").autoincrement().primaryKey(),
  driverId: int("driverId").notNull(),
  date: datetime("date").default(new Date()).notNull(),
  transactionType: mysqlEnum("transactionType", ["debit", "credit"]).notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  description: text("description"),
  shipmentId: int("shipmentId"),
  balanceAfter: decimal("balanceAfter", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type DriverLedgerEntry = typeof driverLedger.$inferSelect;
export type InsertDriverLedgerEntry = typeof driverLedger.$inferInsert;

// ============ Maintenance Records Table ============
export const maintenanceRecords = mysqlTable("maintenanceRecords", {
  id: int("id").autoincrement().primaryKey(),
  truckId: int("truckId").notNull(),
  maintenanceType: varchar("maintenanceType", { length: 100 }).notNull(),
  date: datetime("date").notNull(),
  cost: decimal("cost", { precision: 10, scale: 2 }).notNull(),
  workshop: varchar("workshop", { length: 150 }).notNull(),
  downtimeDays: int("downtimeDays").default(0).notNull(),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type MaintenanceRecord = typeof maintenanceRecords.$inferSelect;
export type InsertMaintenanceRecord = typeof maintenanceRecords.$inferInsert;

// ============ Maintenance Alerts Table ============
export const maintenanceAlerts = mysqlTable("maintenanceAlerts", {
  id: int("id").autoincrement().primaryKey(),
  truckId: int("truckId").notNull(),
  alertType: varchar("alertType", { length: 100 }).notNull(),
  dueDate: datetime("dueDate").notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type MaintenanceAlert = typeof maintenanceAlerts.$inferSelect;
export type InsertMaintenanceAlert = typeof maintenanceAlerts.$inferInsert;

// ============ Shipments Table ============
export const shipments = mysqlTable("shipments", {
  id: int("id").autoincrement().primaryKey(),
  shipmentNumber: varchar("shipmentNumber", { length: 50 }).notNull().unique(),
  originCity: varchar("originCity", { length: 100 }).notNull(),
  destinationCity: varchar("destinationCity", { length: 100 }).notNull(),
  truckId: int("truckId").notNull(),
  driverId: int("driverId").notNull(),
  loadDate: datetime("loadDate").notNull(),
  arrivalDate: datetime("arrivalDate"),
  status: mysqlEnum("status", ["in_progress", "arrived", "canceled"]).default("in_progress").notNull(),
  transportCost: decimal("transportCost", { precision: 10, scale: 2 }).notNull(),
  revenue: decimal("revenue", { precision: 10, scale: 2 }).notNull(),
  netProfit: decimal("netProfit", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Shipment = typeof shipments.$inferSelect;
export type InsertShipment = typeof shipments.$inferInsert;

// ============ Audit Log Table ============
export const auditLog = mysqlTable("auditLog", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  actionTime: datetime("actionTime").default(new Date()).notNull(),
  action: varchar("action", { length: 50 }).notNull(),
  modelName: varchar("modelName", { length: 100 }).notNull(),
  objectId: int("objectId"),
  changeDetails: text("changeDetails"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AuditLogEntry = typeof auditLog.$inferSelect;
export type InsertAuditLogEntry = typeof auditLog.$inferInsert;

// ============ Relations ============
export const trucksRelations = relations(trucks, ({ one, many }) => ({
  currentDriver: one(drivers, {
    fields: [trucks.currentDriverId],
    references: [drivers.id],
  }),
  maintenanceRecords: many(maintenanceRecords),
  maintenanceAlerts: many(maintenanceAlerts),
  shipments: many(shipments),
}));

export const driversRelations = relations(drivers, ({ one, many }) => ({
  linkedTruck: one(trucks, {
    fields: [drivers.linkedTruckId],
    references: [trucks.id],
  }),
  ledgerEntries: many(driverLedger),
  shipments: many(shipments),
}));

export const shipmentRelations = relations(shipments, ({ one, many }) => ({
  truck: one(trucks, {
    fields: [shipments.truckId],
    references: [trucks.id],
  }),
  driver: one(drivers, {
    fields: [shipments.driverId],
    references: [drivers.id],
  }),
  ledgerEntries: many(driverLedger),
}));

export const maintenanceRecordsRelations = relations(maintenanceRecords, ({ one }) => ({
  truck: one(trucks, {
    fields: [maintenanceRecords.truckId],
    references: [trucks.id],
  }),
}));

export const maintenanceAlertsRelations = relations(maintenanceAlerts, ({ one }) => ({
  truck: one(trucks, {
    fields: [maintenanceAlerts.truckId],
    references: [trucks.id],
  }),
}));

export const driverLedgerRelations = relations(driverLedger, ({ one }) => ({
  driver: one(drivers, {
    fields: [driverLedger.driverId],
    references: [drivers.id],
  }),
  shipment: one(shipments, {
    fields: [driverLedger.shipmentId],
    references: [shipments.id],
  }),
}));

export const auditLogRelations = relations(auditLog, ({ one }) => ({
  user: one(users, {
    fields: [auditLog.userId],
    references: [users.id],
  }),
}));

export const usersRelations = relations(users, ({ many }) => ({
  auditLogs: many(auditLog),
}));
