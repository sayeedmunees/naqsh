import type { SQLiteDatabase } from "expo-sqlite";
import type {
  CreateEntryInput, Entry, EntryType, LibraryQueryOptions, Page, UpdateEntryInput,
} from "../../types/library";
import { normalizeSearch } from "../../utils/text-normalization.ts";
import { serialized, transaction } from "../access.ts";
import { INBOX_ID } from "../migrations/library.ts";
import { findDeck } from "./decks.ts";
import { language, optional, page, required, requireParent, text } from "./shared.ts";

const fields = `id, deck_id AS deckId, type, source_text AS sourceText, meaning_text AS meaningText,
  source_language AS sourceLanguage, meaning_language AS meaningLanguage, transliteration, notes,
  example_sentence AS exampleSentence, example_meaning AS exampleMeaning,
  created_at AS createdAt, updated_at AS updatedAt`;

function entryType(value: EntryType) {
  if (!["word", "phrase", "sentence"].includes(value)) throw new Error("Invalid entry type");
  return value;
}

async function newEntry(db: SQLiteDatabase, input: CreateEntryInput) {
  const { deckId = INBOX_ID } = input;
  const deck = required(await findDeck(db, text(deckId, "Deck")), "Deck");
  const {
    sourceLanguage = deck.defaultSourceLanguage,
    meaningLanguage = deck.defaultMeaningLanguage,
  } = input;
  return {
    ...input, deckId,
    sourceLanguage: required(sourceLanguage, "Source language"),
    meaningLanguage: required(meaningLanguage, "Meaning language"),
  };
}

function values(input: CreateEntryInput & Pick<Entry, "deckId" | "sourceLanguage" | "meaningLanguage">) {
  const source = text(input.sourceText, "Source text");
  const meaning = text(input.meaningText, "Meaning text");
  return [
    input.deckId, entryType(input.type), source, meaning,
    language(input.sourceLanguage), language(input.meaningLanguage),
    normalizeSearch(source), normalizeSearch(meaning),
    optional(input.transliteration), optional(input.notes),
    optional(input.exampleSentence), optional(input.exampleMeaning),
  ] as const;
}

export function createEntry(db: SQLiteDatabase, input: CreateEntryInput) {
  return transaction(db, async () => required(await db.getFirstAsync<Entry>(
    `INSERT INTO entries (deck_id, type, source_text, meaning_text, source_language,
      meaning_language, source_key, meaning_key, transliteration, notes, example_sentence, example_meaning)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING ${fields}`,
    ...values(await newEntry(db, input)),
  ), "Entry"));
}

function find(db: SQLiteDatabase, id: string) {
  return db.getFirstAsync<Entry>(`SELECT ${fields} FROM entries WHERE id = ?`, id);
}

export function getEntry(db: SQLiteDatabase, id: string) {
  return serialized(db, () => find(db, id));
}

export function updateEntry(db: SQLiteDatabase, id: string, patch: UpdateEntryInput) {
  return transaction(db, async () => {
    const entry = required(await find(db, id), "Entry");
    const next = { ...entry, ...patch };
    if (next.deckId !== entry.deckId) await requireParent(db, "decks", next.deckId);
    return required(await db.getFirstAsync<Entry>(
      `UPDATE entries SET deck_id = ?, type = ?, source_text = ?, meaning_text = ?,
       source_language = ?, meaning_language = ?, source_key = ?, meaning_key = ?,
       transliteration = ?, notes = ?, example_sentence = ?, example_meaning = ?, updated_at = ?
       WHERE id = ? RETURNING ${fields}`,
      ...values(next), new Date().toISOString(), id,
    ), "Entry");
  });
}

export function moveEntry(db: SQLiteDatabase, id: string, deckId: string) {
  return updateEntry(db, id, { deckId });
}

function applyBulk(db: SQLiteDatabase, ids: readonly string[], operation:
  { kind: "move"; deckId: string } | { kind: "delete" }) {
  return transaction(db, async () => {
    if (!Array.isArray(ids)) throw new Error("Expected entry IDs");
    if (operation.kind === "move") await requireParent(db, "decks", operation.deckId);
    const unique = new Set(ids);
    const now = new Date().toISOString();
    // One bound statement per ID avoids the platform's variable limit.
    for (const id of unique) {
      text(id, "Entry ID");
      const result = operation.kind === "move"
        ? await db.runAsync("UPDATE entries SET deck_id = ?, updated_at = ? WHERE id = ?",
          operation.deckId, now, id)
        : await db.runAsync("DELETE FROM entries WHERE id = ?", id);
      if (result.changes !== 1) throw new Error("Entry not found");
    }
    return unique.size;
  });
}

export function bulkMoveEntries(db: SQLiteDatabase, ids: readonly string[], deckId: string) {
  return applyBulk(db, ids, { kind: "move", deckId });
}

export function bulkDeleteEntries(db: SQLiteDatabase, ids: readonly string[]) {
  return applyBulk(db, ids, { kind: "delete" });
}

export function deleteEntry(db: SQLiteDatabase, id: string) {
  return bulkDeleteEntries(db, [id]);
}

const sortColumns = {
  createdAt: "created_at", updatedAt: "updated_at", source: "source_key", meaning: "meaning_key",
};

export function listEntries(db: SQLiteDatabase, options: LibraryQueryOptions = {}) {
  return serialized(db, async () => {
    const { deckId, shelfId, type, sourceLanguage, meaningLanguage, search,
      sortBy = "createdAt", direction = "desc" } = options;
    if (typeof sortBy !== "string" || !Object.prototype.hasOwnProperty.call(sortColumns, sortBy) ||
        (direction !== "asc" && direction !== "desc")) throw new Error("Invalid sort");

    const filters: string[] = [];
    const args: string[] = [];
    function filter(sql: string, ...params: string[]) {
      filters.push(sql);
      args.push(...params);
    }

    if (deckId !== undefined) filter("deck_id = ?", text(deckId, "Deck ID"));
    if (shelfId !== undefined) {
      filter("deck_id IN (SELECT id FROM decks WHERE shelf_id = ?)", text(shelfId, "Shelf ID"));
    }
    if (type !== undefined) filter("type = ?", entryType(type));
    if (sourceLanguage !== undefined) filter("source_language = ?", language(sourceLanguage));
    if (meaningLanguage !== undefined) filter("meaning_language = ?", language(meaningLanguage));
    if (search !== undefined) {
      const key = normalizeSearch(search);
      if (key) filter("(instr(source_key, ?) > 0 OR instr(meaning_key, ?) > 0)", key, key);
      else if (search.trim()) return [];
    }

    const where = filters.length ? "WHERE " + filters.join(" AND ") : "";
    return db.getAllAsync<Entry>(
      `SELECT ${fields} FROM entries ${where}
       ORDER BY ${sortColumns[sortBy]} ${direction}, id ${direction} LIMIT ? OFFSET ?`,
      ...args, ...page(options),
    );
  });
}

export function listEntriesByDeck(db: SQLiteDatabase, deckId: string, options: LibraryQueryOptions = {}) {
  return listEntries(db, { ...options, deckId });
}

export function listEntriesByShelf(db: SQLiteDatabase, shelfId: string, options: LibraryQueryOptions = {}) {
  return listEntries(db, { ...options, shelfId });
}

export function findDuplicates(db: SQLiteDatabase, input: CreateEntryInput, options: Page = {}) {
  return serialized(db, async () => {
    const entry = await newEntry(db, input);
    return db.getAllAsync<Entry>(
      `SELECT ${fields} FROM entries WHERE deck_id = ? AND source_language = ?
       AND meaning_language = ? AND source_key = ? AND meaning_key = ?
       ORDER BY id LIMIT ? OFFSET ?`,
      entry.deckId, language(entry.sourceLanguage), language(entry.meaningLanguage),
      normalizeSearch(text(entry.sourceText, "Source text")),
      normalizeSearch(text(entry.meaningText, "Meaning text")), ...page(options),
    );
  });
}
