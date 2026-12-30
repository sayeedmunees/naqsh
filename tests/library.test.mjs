import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { test } from "node:test";
import { connect } from "./sqlite.mjs";
import { initialize, loadAppearance, saveAppearance } from "../src/db/settings.ts";
import { INBOX_ID } from "../src/db/migrations/library.ts";
import * as shelves from "../src/db/repositories/shelves.ts";
import * as decks from "../src/db/repositories/decks.ts";
import * as entries from "../src/db/repositories/entries.ts";
import * as counts from "../src/db/repositories/counts.ts";

const word = {
  type: "word", sourceText: "كِتَاب", meaningText: "Book",
  sourceLanguage: "ar", meaningLanguage: "en",
};

function connection(t) {
  const db = connect(":memory:");
  t.after(db.close);
  return db;
}

async function fresh(t) {
  const db = connection(t);
  await initialize(db);
  return db;
}

function legacy(t) {
  const db = connection(t);
  db.execAsync("CREATE TABLE settings (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL);" +
    "INSERT INTO settings VALUES ('appearance','dark'), ('other','preserved'); PRAGMA user_version=1;");
  return db;
}

test("upgrade from version 1 keeps settings and seeds one stable Inbox", async (t) => {
  const db = legacy(t);
  await initialize(db);
  await initialize(db);
  assert.equal(db.getFirstAsync("PRAGMA user_version").user_version, 2);
  assert.equal(await loadAppearance(db), "dark");
  assert.equal(db.getFirstAsync("SELECT value FROM settings WHERE key='other'").value, "preserved");
  assert.equal((await decks.getInbox(db)).id, INBOX_ID);
  assert.equal((await decks.listDecks(db)).length, 1);
  await saveAppearance(db, "light");
  assert.equal(await loadAppearance(db), "light");
});

test("file-backed vocabulary, language and search keys survive a close and reopen", async (t) => {
  const dir = mkdtempSync("tests/naqsh-");
  const path = dir + "/naqsh.db";
  let db = connect(path);
  t.after(() => {
    db.close();
    rmSync(dir, { recursive: true });
  });
  await Promise.all([initialize(db), initialize(db)]);
  const shelf = await shelves.createShelf(db, { name: "Reading" });
  const deck = await decks.createDeck(db, { name: "Arabic", shelfId: shelf.id });
  const original = await entries.createEntry(db, { ...word, deckId: deck.id });
  db.close();
  db = connect(path);
  await initialize(db);
  const results = await entries.listEntriesByShelf(db, shelf.id, { search: "كتاب" });
  assert.deepEqual(results, [original]);
  assert.equal(db.getFirstAsync("PRAGMA foreign_keys").foreign_keys, 1);
  assert.equal((await decks.listDecks(db)).length, 2);
});

test("a concurrent preference write stays outside a failed library transaction", async (t) => {
  const db = await fresh(t);
  const item = await entries.createEntry(db, word);
  await Promise.all([
    assert.rejects(entries.bulkDeleteEntries(db, [item.id, "missing"]), /not found/),
    saveAppearance(db, "dark"),
  ]);
  assert.equal(await loadAppearance(db), "dark");
  assert.equal((await entries.getEntry(db, item.id)).sourceText, word.sourceText);
});

test("failed version 2 migration rolls back new objects and can retry", async (t) => {
  const db = legacy(t);
  const execute = db.execAsync;
  db.execAsync = (sql) => {
    if (sql === "PRAGMA user_version = 2") throw new Error("interrupted");
    execute(sql);
  };
  await assert.rejects(initialize(db), /interrupted/);
  assert.equal(db.getFirstAsync("PRAGMA user_version").user_version, 1);
  assert.equal(db.getFirstAsync("SELECT count(*) AS n FROM sqlite_master WHERE type='table'").n, 1);
  assert.equal(await loadAppearance(db), "dark");
  db.execAsync = execute;
  await initialize(db);
  assert.equal((await decks.getInbox(db)).id, INBOX_ID);
});

test("fresh initialization adds only Inbox and enforces foreign keys", async (t) => {
  const db = await fresh(t);
  await initialize(db);
  assert.deepEqual({ ...await counts.libraryCounts(db) }, {
    entries: 0, words: 0, phrases: 0, sentences: 0, decks: 1, userDecks: 0, shelves: 0,
  });
  assert.throws(() => db.runAsync("INSERT INTO decks(name,shelf_id) VALUES (?,?)", "Bad", "missing"), /FOREIGN KEY/);
  await entries.createEntry(db, word);
  assert.throws(() => db.execAsync("UPDATE entries SET deck_id='missing'"), /FOREIGN KEY/);
  assert.throws(() => db.execAsync("UPDATE entries SET type='invalid'"), /CHECK/);
  assert.deepEqual(db.getAllAsync("PRAGMA foreign_key_check"), []);
});

test("shelf and deck CRUD, moves and safe unshelving", async (t) => {
  const db = await fresh(t);
  const a = await shelves.createShelf(db, { name: "Arabic", sortOrder: 2 });
  const b = await shelves.createShelf(db, { name: "Reading" });
  await shelves.updateShelf(db, a.id, { name: "Languages", description: "Study" });
  assert.equal((await shelves.getShelf(db, a.id)).name, "Languages");
  assert.deepEqual((await shelves.listShelves(db)).map(s => s.id), [b.id, a.id]);
  const deck = await decks.createDeck(db, { name: "Books", shelfId: a.id });
  assert.match(deck.id, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  assert.equal(new Date(deck.createdAt).toISOString(), deck.createdAt);
  await decks.updateDeck(db, deck.id, { name: "Texts", sortOrder: 5 });
  await decks.moveDeck(db, deck.id, b.id);
  assert.equal((await decks.listDecksByShelf(db, b.id))[0].name, "Texts");
  await decks.moveDeck(db, deck.id, null);
  assert.equal((await decks.listDecksByShelf(db, null)).length, 2);
  await decks.moveDeck(db, deck.id, a.id);
  const entry = await entries.createEntry(db, { ...word, deckId: deck.id });
  await shelves.deleteShelf(db, a.id);
  assert.equal(await shelves.getShelf(db, a.id), null);
  assert.equal((await decks.getDeck(db, deck.id)).shelfId, null);
  assert.equal((await entries.getEntry(db, entry.id)).deckId, deck.id);
});

test("Inbox identity survives renaming and cannot be deleted or reassigned", async (t) => {
  const db = await fresh(t);
  await decks.updateDeck(db, INBOX_ID, { name: "Incoming" });
  const ordinary = await decks.createDeck(db, { name: "Inbox" });
  await initialize(db);
  assert.equal((await decks.getInbox(db)).name, "Incoming");
  await assert.rejects(decks.deleteDeck(db, INBOX_ID, "deleteEntries"), /Inbox/);
  assert.throws(() => db.runAsync("DELETE FROM decks WHERE id=?", INBOX_ID), /Inbox/);
  assert.throws(() => db.runAsync("UPDATE decks SET id='other' WHERE id=?", INBOX_ID), /Inbox/);
  await assert.rejects(decks.moveDeck(db, INBOX_ID, "any"), /unshelved/);
  await decks.deleteDeck(db, ordinary.id, "moveToInbox");
  assert.equal((await counts.libraryCounts(db)).userDecks, 0);
});

test("creation defaults never overwrite entry languages on edits or moves", async (t) => {
  const db = await fresh(t);
  const deck = await decks.createDeck(db, {
    name: "Books", defaultSourceLanguage: "ar", defaultMeaningLanguage: "en-us",
  });
  const item = await entries.createEntry(db, {
    deckId: deck.id, sourceText: "كتاب", meaningText: "Book", type: "word", transliteration: "kitab",
  });
  assert.equal(item.meaningLanguage, "en-US");
  await decks.updateDeck(db, deck.id, { defaultMeaningLanguage: "ml" });
  const override = await entries.createEntry(db, { ...word, deckId: deck.id });
  assert.equal(override.meaningLanguage, "en");
  const updated = await entries.updateEntry(db, item.id, {
    notes: "Long\n".repeat(1000), transliteration: null, exampleSentence: "هذا كتاب.", exampleMeaning: "This is a book.",
  });
  assert.equal(updated.transliteration, null);
  assert.equal(updated.notes, "Long\n".repeat(1000));
  assert.equal(updated.exampleMeaning, "This is a book.");
  await entries.moveEntry(db, item.id, INBOX_ID);
  assert.equal((await entries.getEntry(db, item.id)).meaningLanguage, "en-US");
  assert.equal((await entries.listEntriesByDeck(db, deck.id)).length, 1);
  await entries.deleteEntry(db, item.id);
  assert.equal(await entries.getEntry(db, item.id), null);
});

test("invalid text, types, languages, parents and sort orders are rejected", async (t) => {
  const db = await fresh(t);
  await assert.rejects(shelves.createShelf(db, { name: "\n " }), /Name/);
  await assert.rejects(decks.createDeck(db, { name: "" }), /Name/);
  await assert.rejects(decks.createDeck(db, { name: "A", sortOrder: 1.2 }), /sort/);
  await assert.rejects(decks.createDeck(db, { name: "A", shelfId: "missing" }), /Shelf/);
  await assert.rejects(decks.createDeck(db, { name: "A", defaultMeaningLanguage: "en_US" }), /language/);
  for (const change of [{ sourceText: "   " }, { meaningText: "\t" }, { type: "other" },
    { sourceLanguage: "en_US" }, { meaningLanguage: null }, { deckId: "missing" }]) {
    await assert.rejects(entries.createEntry(db, { ...word, ...change }));
  }
  const item = await entries.createEntry(db, word);
  await assert.rejects(entries.moveEntry(db, item.id, "missing"), /Deck/);
  await assert.rejects(entries.updateEntry(db, item.id, { meaningText: "" }), /Meaning/);
  assert.equal((await entries.getEntry(db, item.id)).meaningText, "Book");
});

test("deleting a deck requires an explicit choice and preserves other decks", async (t) => {
  const db = await fresh(t);
  const deck = await decks.createDeck(db, { name: "A" });
  const a = await entries.createEntry(db, { ...word, deckId: deck.id });
  await assert.rejects(decks.deleteDeck(db, deck.id), /Choose/);
  await assert.rejects(decks.deleteDeck(db, deck.id, "other"), /Choose/);
  assert.throws(() => db.runAsync("DELETE FROM decks WHERE id=?", deck.id), /FOREIGN KEY/);
  assert.equal(await decks.moveEntriesToInbox(db, deck.id), 1);
  await entries.moveEntry(db, a.id, deck.id);
  await decks.deleteDeck(db, deck.id, "moveToInbox");
  assert.equal(await decks.getDeck(db, deck.id), null);
  assert.equal((await entries.getEntry(db, a.id)).deckId, INBOX_ID);
  const second = await decks.createDeck(db, { name: "B" });
  const b = await entries.createEntry(db, { ...word, deckId: second.id });
  await decks.deleteDeck(db, second.id, "deleteEntries");
  assert.equal(await entries.getEntry(db, b.id), null);
  assert.equal(await decks.getDeck(db, second.id), null);
  assert.equal((await counts.libraryCounts(db)).entries, 1);
});

test("failed deck deletion rolls back both transfer and removal", async (t) => {
  const db = await fresh(t);
  const deck = await decks.createDeck(db, { name: "A" });
  const item = await entries.createEntry(db, { ...word, deckId: deck.id });
  db.execAsync("CREATE TRIGGER stop_delete BEFORE DELETE ON decks BEGIN SELECT RAISE(ABORT,'stop'); END;");
  for (const behavior of ["moveToInbox", "deleteEntries"]) {
    await assert.rejects(decks.deleteDeck(db, deck.id, behavior), /stop/);
    assert.equal((await entries.getEntry(db, item.id)).deckId, deck.id);
  }
});

test("bulk moves and deletes are atomic and deduplicate IDs", async (t) => {
  const db = await fresh(t);
  const deck = await decks.createDeck(db, { name: "A" });
  const [a, b] = await Promise.all([entries.createEntry(db, word), entries.createEntry(db, word)]);
  await assert.rejects(entries.bulkMoveEntries(db, [a.id, "missing"], deck.id), /Entry/);
  assert.equal((await entries.getEntry(db, a.id)).deckId, INBOX_ID);
  await assert.rejects(entries.bulkDeleteEntries(db, [b.id, "missing"]), /Entry/);
  assert.equal(await entries.bulkMoveEntries(db, [a.id, b.id, b.id], deck.id), 2);
  assert.equal((await entries.listEntriesByDeck(db, deck.id)).length, 2);
  assert.equal(await entries.bulkDeleteEntries(db, [a.id, b.id]), 2);
  assert.equal((await counts.libraryCounts(db)).entries, 0);
});

test("mixed Inbox preserves multilingual, multiline and Arabic originals", async (t) => {
  const db = await fresh(t);
  const a = await entries.createEntry(db, word);
  const b = await entries.createEntry(db, {
    type: "sentence", sourceText: "ഒരു പുസ്തകം\nവായിക്കുക.", meaningText: "Read\na book.",
    sourceLanguage: "ml", meaningLanguage: "en",
  });
  assert.equal(b.deckId, INBOX_ID);
  for (const search of ["كتاب", "كِتَاب", "كِتاب"]) {
    const result = await entries.listEntries(db, { search });
    assert.equal(result.length, 1);
    assert.equal(result[0].sourceText, word.sourceText);
  }
  assert.equal((await entries.listEntries(db, { search: "BoOk" })).length, 2);
  assert.equal((await entries.listEntries(db, { search: "READ\nA" }))[0].sourceText, b.sourceText);
  await entries.updateEntry(db, a.id, { sourceText: "أمل", meaningText: "hope" });
  for (const search of ["كتاب", "امل", "كِتَاب"]) {
    assert.equal((await entries.listEntries(db, { search })).length, 0);
  }
});

test("literal SQL characters, combining text and injection-shaped input", async (t) => {
  const db = await fresh(t);
  await entries.createEntry(db, word);
  const input = "O'Brien 50%_\\ café";
  await entries.createEntry(db, { ...word, sourceText: input });
  for (const search of ["o'BRIEN", "%", "_", "\\", "cafe\u0301"]) {
    const rows = await entries.listEntries(db, { search });
    assert.equal(rows.length, 1);
    assert.equal(rows[0].sourceText, input);
  }
  assert.equal((await entries.listEntries(db, { search: "' OR 1=1 --" })).length, 0);
  for (const options of [{ sortBy: "constructor" }, { sortBy: "source; DROP TABLE entries" },
    { direction: "bad" }, { limit: 501 }, { offset: -1 }, { type: "other" }]) {
    await assert.rejects(entries.listEntries(db, options));
  }
  assert.equal((await counts.libraryCounts(db)).entries, 2);
});

test("duplicates match both normalized texts, both languages and deck", async (t) => {
  const db = await fresh(t);
  const deck = await decks.createDeck(db, { name: "A" });
  for (const patch of [{}, { sourceText: "كتاب", meaningText: "book" }, { meaningText: "volume" },
    { deckId: deck.id }, { sourceLanguage: "fa" }, { meaningLanguage: "ml" }]) {
    await entries.createEntry(db, { ...word, ...patch });
  }
  assert.equal((await entries.findDuplicates(db, word)).length, 2);
  assert.equal((await entries.findDuplicates(db, { ...word, deckId: deck.id })).length, 1);
  assert.equal((await counts.libraryCounts(db)).entries, 6);
});

test("counts include empty collections, filters combine and tied pages remain stable", async (t) => {
  const db = await fresh(t);
  const shelf = await shelves.createShelf(db, { name: "A" });
  const empty = await shelves.createShelf(db, { name: "B" });
  const deck = await decks.createDeck(db, { name: "D", shelfId: shelf.id });
  for (const type of ["phrase", "word", "sentence"]) {
    await entries.createEntry(db, { ...word, type, deckId: deck.id });
  }
  assert.deepEqual({ ...await counts.libraryCounts(db) }, {
    entries: 3, words: 1, phrases: 1, sentences: 1, decks: 2, userDecks: 1, shelves: 2,
  });
  const byDeck = await counts.entryCountsByDeck(db);
  const byShelf = await counts.entryCountsByShelf(db);
  assert.equal(byDeck.find(r => r.id === INBOX_ID).entries, 0);
  assert.equal(byDeck.find(r => r.id === deck.id).entries, 3);
  assert.equal(byShelf.find(r => r.id === empty.id).entries, 0);
  assert.equal(byShelf.find(r => r.id === shelf.id).entries, 3);
  const filtered = await entries.listEntriesByShelf(db, shelf.id, {
    deckId: deck.id, type: "phrase", sourceLanguage: "AR", meaningLanguage: "en", search: "book",
  });
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].type, "phrase");
  assert.equal((await entries.listEntries(db, { sourceLanguage: "ml" })).length, 0);
  const order = { sortBy: "source", direction: "asc" };
  const all = (await entries.listEntries(db, order)).map(row => row.id);
  assert.deepEqual(all, [...all].sort());
  for (let offset = 0; offset < 3; offset++) {
    assert.equal((await entries.listEntries(db, { ...order, limit: 1, offset }))[0].id, all[offset]);
  }
  assert.deepEqual((await entries.listEntries(db, { sortBy: "meaning" })).map(r => r.id), all.reverse());
});
