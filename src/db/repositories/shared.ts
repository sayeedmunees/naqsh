import type { SQLiteDatabase } from "expo-sqlite";
import type { CreateShelfInput, Page } from "../../types/library";

export const collectionFields = `id, name, description, sort_order AS sortOrder,
  created_at AS createdAt, updated_at AS updatedAt`;

export function required<T>(row: T | null | undefined, kind: string): T {
  if (row == null) throw new Error(kind + " not found");
  return row;
}

export function text(value: string, field: string) {
  if (typeof value !== "string" || !value.trim()) throw new Error(field + " is required");
  return value;
}

export function optional(value?: string | null) {
  if (value != null && typeof value !== "string") throw new Error("Expected optional text");
  return value ?? null;
}

export function language(value: string) {
  text(value, "Language");
  try {
    return Intl.getCanonicalLocales(value)[0];
  } catch {
    throw new Error("Invalid language identifier");
  }
}

export function collection(input: CreateShelfInput) {
  const { sortOrder = 0 } = input;
  if (!Number.isSafeInteger(sortOrder)) throw new Error("Invalid sort order");
  return [text(input.name, "Name").trim(), optional(input.description), sortOrder] as const;
}

export function page({ limit = 50, offset = 0 }: Page) {
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > 500 ||
      !Number.isSafeInteger(offset) || offset < 0) {
    throw new Error("Invalid page. Use limit 1–500 and a nonnegative offset.");
  }
  return [limit, offset] as const;
}

export async function requireParent(db: SQLiteDatabase, table: "shelves" | "decks", id: string) {
  const kind = table === "shelves" ? "Shelf" : "Deck";
  required(await db.getFirstAsync(`SELECT id FROM ${table} WHERE id = ?`, text(id, kind)), kind);
}
