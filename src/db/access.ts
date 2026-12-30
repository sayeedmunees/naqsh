import type { SQLiteDatabase } from "expo-sqlite";

// Expo transactions include other statements on the same connection. Queue
// complete operations, including reads and settings, to avoid interleaving.
const queues = new WeakMap<SQLiteDatabase, Promise<void>>();

export function serialized<T>(db: SQLiteDatabase, task: () => Promise<T>): Promise<T> {
  const result = (queues.get(db) ?? Promise.resolve()).then(task);
  queues.set(db, result.then(() => {}, () => {}));
  return result;
}

export function transaction<T>(db: SQLiteDatabase, task: () => Promise<T>) {
  return serialized(db, async () => {
    let result!: T;
    await db.withTransactionAsync(async () => { result = await task(); });
    return result;
  });
}
