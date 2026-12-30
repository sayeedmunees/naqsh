import type { SQLiteDatabase } from "expo-sqlite";
import type { CreateDeckInput, Deck, DeckDeletion, Page, UpdateDeckInput } from "../../types/library";
import { serialized, transaction } from "../access.ts";
import { INBOX_ID } from "../migrations/library.ts";
import { collection, collectionFields, language, page, required, requireParent } from "./shared.ts";

const fields = `${collectionFields}, shelf_id AS shelfId,
  default_source_language AS defaultSourceLanguage, default_meaning_language AS defaultMeaningLanguage`;

async function values(db: SQLiteDatabase, input: CreateDeckInput) {
  const { shelfId = null, defaultSourceLanguage: source, defaultMeaningLanguage: meaning } = input;
  if (shelfId !== null) await requireParent(db, "shelves", shelfId);
  return [...collection(input), shelfId, source == null ? null : language(source),
    meaning == null ? null : language(meaning)] as const;
}

// Internal lookup for use inside repository transactions.
export function findDeck(db: SQLiteDatabase, id: string) {
  return db.getFirstAsync<Deck>(`SELECT ${fields} FROM decks WHERE id = ?`, id);
}

export function getDeck(db: SQLiteDatabase, id: string) {
  return serialized(db, () => findDeck(db, id));
}

export async function getInbox(db: SQLiteDatabase) {
  return required(await getDeck(db, INBOX_ID), "Inbox");
}

export function listDecks(db: SQLiteDatabase, options: Page & { shelfId?: string | null } = {}) {
  const { shelfId } = options;
  return serialized(db, () => db.getAllAsync<Deck>(
    `SELECT ${fields} FROM decks ${shelfId === undefined ? "" : "WHERE shelf_id IS ?"}
     ORDER BY sort_order, name, id LIMIT ? OFFSET ?`,
    ...(shelfId === undefined ? [] : [shelfId]), ...page(options),
  ));
}

export function listDecksByShelf(db: SQLiteDatabase, shelfId: string | null, options: Page = {}) {
  return listDecks(db, { ...options, shelfId });
}

export function createDeck(db: SQLiteDatabase, input: CreateDeckInput) {
  return transaction(db, async () => required(await db.getFirstAsync<Deck>(
    `INSERT INTO decks (name, description, sort_order, shelf_id, default_source_language, default_meaning_language)
     VALUES (?, ?, ?, ?, ?, ?) RETURNING ${fields}`,
    ...await values(db, input),
  ), "Deck"));
}

export function updateDeck(db: SQLiteDatabase, id: string, patch: UpdateDeckInput) {
  return transaction(db, async () => {
    const deck = required(await findDeck(db, id), "Deck");
    if (id === INBOX_ID && patch.shelfId != null) throw new Error("Inbox must remain unshelved");
    return required(await db.getFirstAsync<Deck>(
      `UPDATE decks SET name = ?, description = ?, sort_order = ?, shelf_id = ?,
       default_source_language = ?, default_meaning_language = ?, updated_at = ?
       WHERE id = ? RETURNING ${fields}`,
      ...await values(db, { ...deck, ...patch }), new Date().toISOString(), id,
    ), "Deck");
  });
}

export function moveDeck(db: SQLiteDatabase, id: string, shelfId: string | null) {
  return updateDeck(db, id, { shelfId });
}

async function transfer(db: SQLiteDatabase, id: string) {
  const result = await db.runAsync("UPDATE entries SET deck_id = ?, updated_at = ? WHERE deck_id = ?",
    INBOX_ID, new Date().toISOString(), id);
  return result.changes;
}

export function moveEntriesToInbox(db: SQLiteDatabase, id: string) {
  return transaction(db, async () => {
    if (id === INBOX_ID) return 0;
    await requireParent(db, "decks", id);
    return transfer(db, id);
  });
}

export function deleteDeck(db: SQLiteDatabase, id: string, behavior: DeckDeletion) {
  return transaction(db, async () => {
    if (id === INBOX_ID) throw new Error("Cannot delete Inbox");
    await requireParent(db, "decks", id);
    if (behavior === "moveToInbox") {
      await transfer(db, id);
    } else if (behavior === "deleteEntries") {
      await db.runAsync("DELETE FROM entries WHERE deck_id = ?", id);
    } else {
      throw new Error("Choose moveToInbox or deleteEntries");
    }
    await db.runAsync("DELETE FROM decks WHERE id = ?", id);
  });
}
