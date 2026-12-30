import type { SQLiteDatabase } from "expo-sqlite";
import type { CreateShelfInput, Page, Shelf, UpdateShelfInput } from "../../types/library";
import { serialized, transaction } from "../access.ts";
import { collection, collectionFields, page, required } from "./shared.ts";

function find(db: SQLiteDatabase, id: string) {
  return db.getFirstAsync<Shelf>(`SELECT ${collectionFields} FROM shelves WHERE id = ?`, id);
}

export function getShelf(db: SQLiteDatabase, id: string) {
  return serialized(db, () => find(db, id));
}

export function listShelves(db: SQLiteDatabase, options: Page = {}) {
  return serialized(db, () => db.getAllAsync<Shelf>(
    `SELECT ${collectionFields} FROM shelves ORDER BY sort_order, name, id LIMIT ? OFFSET ?`,
    ...page(options),
  ));
}

export function createShelf(db: SQLiteDatabase, input: CreateShelfInput) {
  return serialized(db, async () => required(await db.getFirstAsync<Shelf>(
    `INSERT INTO shelves (name, description, sort_order) VALUES (?, ?, ?) RETURNING ${collectionFields}`,
    ...collection(input),
  ), "Shelf"));
}

export function updateShelf(db: SQLiteDatabase, id: string, patch: UpdateShelfInput) {
  return transaction(db, async () => {
    const shelf = required(await find(db, id), "Shelf");
    return required(await db.getFirstAsync<Shelf>(
      `UPDATE shelves SET name = ?, description = ?, sort_order = ?, updated_at = ?
       WHERE id = ? RETURNING ${collectionFields}`,
      ...collection({ ...shelf, ...patch }), new Date().toISOString(), id,
    ), "Shelf");
  });
}

export function deleteShelf(db: SQLiteDatabase, id: string) {
  return transaction(db, async () => {
    // Also update timestamps. ON DELETE SET NULL protects direct SQL deletes.
    await db.runAsync("UPDATE decks SET shelf_id = NULL, updated_at = ? WHERE shelf_id = ?",
      new Date().toISOString(), id);
    const result = await db.runAsync("DELETE FROM shelves WHERE id = ?", id);
    if (!result.changes) throw new Error("Shelf not found");
  });
}
