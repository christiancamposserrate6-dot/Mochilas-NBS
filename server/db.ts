import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, storeData, users } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;
let storeDataCapacityReady = false;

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

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    throw new Error("Database is not available");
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

export async function getStoreSnapshot<T = unknown>(): Promise<T | null> {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(storeData).where(eq(storeData.id, 1)).limit(1);
  if (!rows[0]) return null;
  try { return JSON.parse(rows[0].payload) as T; } catch { return null; }
}

export async function saveStoreSnapshot(payload: unknown): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  if (!storeDataCapacityReady) {
    try {
      await db.execute(sql`ALTER TABLE \`storeData\` MODIFY COLUMN \`payload\` LONGTEXT NOT NULL`);
      storeDataCapacityReady = true;
    } catch (error) {
      console.warn("[Database] Could not expand storeData payload capacity:", error);
    }
  }
  const current = await getStoreSnapshot<{ products?: Array<Record<string, unknown>>; settings?: Record<string, unknown> }>();
  const incoming = payload as { products?: Array<Record<string, unknown>> };
  const currentProducts = Array.isArray(current?.products) ? current.products : [];
  const currentById = new Map(currentProducts.map(product => [String(product.id ?? ""), product]));
  const products = Array.isArray(incoming?.products) ? incoming.products.map(product => {
    const previous = currentById.get(String(product.id ?? ""));
    const incomingImage = typeof product.image === "string" ? product.image : "";
    const previousImage = typeof previous?.image === "string" ? previous.image : "";
    const incomingIsPlaceholder = incomingImage === "/products/1000198435.jpg";
    const previousIsReal = Boolean(previousImage) && previousImage !== "/products/1000198435.jpg";
    if (incomingIsPlaceholder && previousIsReal) return { ...product, image: previousImage, gallery: previous?.gallery ?? product.gallery };
    return product;
  }) : incoming?.products;
  const incomingRecord = (payload && typeof payload === "object" ? payload : {}) as Record<string, unknown>;
  const currentSettings = current?.settings && typeof current.settings === "object" ? current.settings as Record<string, unknown> : {};
  const incomingSettings = incomingRecord.settings && typeof incomingRecord.settings === "object" ? incomingRecord.settings as Record<string, unknown> : {};
  const mergedSettings = { ...currentSettings, ...incomingSettings };
  for (const key of ["businessName", "whatsapp", "email", "instagram", "coverImage"] as const) {
    if (typeof incomingSettings[key] === "string" && !incomingSettings[key].trim() && typeof currentSettings[key] === "string" && currentSettings[key].trim()) mergedSettings[key] = currentSettings[key];
  }
  const settings = {
    ...mergedSettings,
    whatsapp: typeof mergedSettings.whatsapp === "string" && mergedSettings.whatsapp.trim() ? mergedSettings.whatsapp.trim() : "61200002",
    adminEmails: Array.from(new Set([
      ...(Array.isArray(currentSettings.adminEmails) ? currentSettings.adminEmails : []),
      ...(Array.isArray(incomingSettings.adminEmails) ? incomingSettings.adminEmails : []),
      "christiancamposserrate6@gmail.com",
      "floresballon@hotmail.com",
    ].filter((email): email is string => typeof email === "string").map(email => email.trim().toLowerCase()))),
  };
  const safePayload = Array.isArray(products) ? { ...incomingRecord, products, settings } : { ...incomingRecord, settings };
  const serialized = JSON.stringify(safePayload);
  await db.insert(storeData).values({ id: 1, payload: serialized }).onDuplicateKeyUpdate({ set: { payload: serialized } });
}

// TODO: add feature queries here as your schema grows.
