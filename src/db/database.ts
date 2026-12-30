import { openDatabaseAsync, type SQLiteDatabase } from "expo-sqlite";
import { initialize } from "./settings";

let connection: Promise<SQLiteDatabase> | undefined;

async function open() {
  const db = await openDatabaseAsync("naqsh.db");
  try {
    await initialize(db);
    return db;
  } catch (error) {
    await db.closeAsync();
    throw error;
  }
}

export function database() {
  connection ??= open().catch((error) => {
    connection = undefined;
    throw error;
  });
  return connection;
}
