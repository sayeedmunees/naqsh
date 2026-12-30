import type { SQLiteDatabase } from "expo-sqlite";
import { serialized } from "./access.ts";
import { libraryMigration } from "./migrations/library.ts";

export const preferences = ["system", "light", "dark"] as const;
export type Preference = (typeof preferences)[number];

export function resolveAppearance(preference: Preference, system: string | undefined) {
  return preference === "system" ? (system === "dark" ? "dark" : "light") : preference;
}

const migrations = [
  "CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL)",
  libraryMigration,
];

export function initialize(db: SQLiteDatabase) {
  return serialized(db, () => migrate(db));
}

async function migrate(db: SQLiteDatabase) {
  await db.execAsync("PRAGMA foreign_keys = ON");
  await db.withTransactionAsync(async () => {
    const row = await db.getFirstAsync<{ user_version: number }>("PRAGMA user_version");
    if (!row || row.user_version < 0 || row.user_version > migrations.length) {
      throw new Error("Unsupported Naqsh database version");
    }
    for (let i = row.user_version; i < migrations.length; i++) {
      await db.execAsync(migrations[i]);
      // SQLite PRAGMAs cannot bind parameters. Only use the internal migration index.
      await db.execAsync(`PRAGMA user_version = ${i + 1}`);
    }
  });
}

export async function loadAppearance(db: SQLiteDatabase): Promise<Preference> {
  const row = await serialized(db, () => db.getFirstAsync<{ value: string }>(
    "SELECT value FROM settings WHERE key = ?", "appearance",
  ));
  return preferences.find((item) => item === row?.value) ?? "system";
}

export async function saveAppearance(db: SQLiteDatabase, preference: Preference) {
  if (!preferences.includes(preference)) throw new Error("Invalid appearance");
  await serialized(db, () => db.runAsync(
    "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    "appearance", preference,
  ));
}
