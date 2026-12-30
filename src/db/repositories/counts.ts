import type { SQLiteDatabase } from "expo-sqlite";
import { serialized } from "../access.ts";
import { INBOX_ID } from "../migrations/library.ts";
import { required } from "./shared.ts";

type LibraryCounts = {
  entries: number;
  words: number;
  phrases: number;
  sentences: number;
  decks: number;
  userDecks: number;
  shelves: number;
};

export function libraryCounts(db: SQLiteDatabase) {
  return serialized(db, async () => required(await db.getFirstAsync<LibraryCounts>(
    `SELECT count(*) AS entries,
       count(CASE WHEN type = 'word' THEN 1 END) AS words,
       count(CASE WHEN type = 'phrase' THEN 1 END) AS phrases,
       count(CASE WHEN type = 'sentence' THEN 1 END) AS sentences,
       (SELECT count(*) FROM decks) AS decks,
       (SELECT count(*) FROM decks WHERE id <> ?) AS userDecks,
       (SELECT count(*) FROM shelves) AS shelves
     FROM entries`, INBOX_ID,
  ), "Library counts"));
}

type EntryCount = { id: string; entries: number };

export function entryCountsByDeck(db: SQLiteDatabase) {
  return serialized(db, () => db.getAllAsync<EntryCount>(
    `SELECT d.id, count(e.id) AS entries FROM decks d
     LEFT JOIN entries e ON e.deck_id = d.id GROUP BY d.id ORDER BY d.id`,
  ));
}

export function entryCountsByShelf(db: SQLiteDatabase) {
  return serialized(db, () => db.getAllAsync<EntryCount>(
    `SELECT s.id, count(e.id) AS entries FROM shelves s
     LEFT JOIN decks d ON d.shelf_id = s.id
     LEFT JOIN entries e ON e.deck_id = d.id GROUP BY s.id ORDER BY s.id`,
  ));
}
