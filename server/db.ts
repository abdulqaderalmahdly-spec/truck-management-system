import { eq, desc, and, gte, lte } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, users, 
  trucks, InsertTruck, Truck,
  drivers, InsertDriver, Driver,
  shipments, InsertShipment, Shipment,
  maintenanceRecords, InsertMaintenanceRecord,
  maintenanceAlerts, InsertMaintenanceAlert,
  driverLedger, InsertDriverLedgerEntry,
  auditLog, InsertAuditLogEntry
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ============ User Queries ============
export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getAllUsers() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(users);
}

// ============ Truck Queries ============
export async function createTruck(data: InsertTruck) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(trucks).values(data);
  return result;
}

export async function getAllTrucks() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(trucks);
}

export async function getTruckById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(trucks).where(eq(trucks.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function updateTruck(id: number, data: Partial<InsertTruck>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(trucks).set(data).where(eq(trucks.id, id));
}

export async function deleteTruck(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.delete(trucks).where(eq(trucks.id, id));
}

// ============ Driver Queries ============
export async function createDriver(data: InsertDriver) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(drivers).values(data);
}

export async function getAllDrivers() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(drivers);
}

export async function getDriverById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(drivers).where(eq(drivers.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function updateDriver(id: number, data: Partial<InsertDriver>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(drivers).set(data).where(eq(drivers.id, id));
}

export async function deleteDriver(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.delete(drivers).where(eq(drivers.id, id));
}

// ============ Shipment Queries ============
export async function createShipment(data: InsertShipment) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(shipments).values(data);
}

export async function getAllShipments() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(shipments).orderBy(desc(shipments.createdAt));
}

export async function getShipmentById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(shipments).where(eq(shipments.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function updateShipment(id: number, data: Partial<InsertShipment>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(shipments).set(data).where(eq(shipments.id, id));
}

export async function deleteShipment(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.delete(shipments).where(eq(shipments.id, id));
}

// ============ Maintenance Queries ============
export async function createMaintenanceRecord(data: InsertMaintenanceRecord) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(maintenanceRecords).values(data);
}

export async function getMaintenanceRecordsByTruck(truckId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(maintenanceRecords).where(eq(maintenanceRecords.truckId, truckId)).orderBy(desc(maintenanceRecords.date));
}

export async function getAllMaintenanceRecords() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(maintenanceRecords).orderBy(desc(maintenanceRecords.date));
}

export async function updateMaintenanceRecord(id: number, data: Partial<InsertMaintenanceRecord>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(maintenanceRecords).set(data).where(eq(maintenanceRecords.id, id));
}

export async function deleteMaintenanceRecord(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.delete(maintenanceRecords).where(eq(maintenanceRecords.id, id));
}

// ============ Maintenance Alerts Queries ============
export async function createMaintenanceAlert(data: InsertMaintenanceAlert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(maintenanceAlerts).values(data);
}

export async function getMaintenanceAlertsByTruck(truckId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(maintenanceAlerts).where(eq(maintenanceAlerts.truckId, truckId));
}

export async function updateMaintenanceAlert(id: number, data: Partial<InsertMaintenanceAlert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(maintenanceAlerts).set(data).where(eq(maintenanceAlerts.id, id));
}

// ============ Driver Ledger Queries ============
export async function addDriverLedgerEntry(data: InsertDriverLedgerEntry) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(driverLedger).values(data);
}

export async function getDriverLedger(driverId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(driverLedger).where(eq(driverLedger.driverId, driverId)).orderBy(desc(driverLedger.date));
}

export async function getDriverBalance(driverId: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(driverLedger).where(eq(driverLedger.driverId, driverId)).orderBy(desc(driverLedger.date)).limit(1);
  return result.length > 0 ? result[0].balanceAfter : null;
}

// ============ Audit Log Queries ============
export async function createAuditLog(data: InsertAuditLogEntry) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(auditLog).values(data);
}

export async function getAuditLogs(limit: number = 100) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(auditLog).orderBy(desc(auditLog.actionTime)).limit(limit);
}

export async function getAuditLogsByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(auditLog).where(eq(auditLog.userId, userId)).orderBy(desc(auditLog.actionTime));
}

// ============ Revenue Reports ============
export async function getTotalRevenue(startDate?: Date, endDate?: Date) {
  const db = await getDb();
  if (!db) return null;
  
  let query = db.select().from(shipments);
  
  if (startDate && endDate) {
    query = query.where(and(
      gte(shipments.createdAt, startDate),
      lte(shipments.createdAt, endDate)
    )) as any;
  }
  
  const results = await query;
  const total = results.reduce((sum, s) => sum + parseFloat(s.revenue.toString()), 0);
  return total;
}

export async function getTotalCosts(startDate?: Date, endDate?: Date) {
  const db = await getDb();
  if (!db) return null;
  
  let query = db.select().from(shipments);
  
  if (startDate && endDate) {
    query = query.where(and(
      gte(shipments.createdAt, startDate),
      lte(shipments.createdAt, endDate)
    )) as any;
  }
  
  const results = await query;
  const total = results.reduce((sum, s) => sum + parseFloat(s.transportCost.toString()), 0);
  return total;
}
