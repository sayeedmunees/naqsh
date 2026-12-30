// A reserved UUID is independent of the editable Inbox name.
export const INBOX_ID = "4cbd626e-5432-49c7-bd17-05828cd13439";

// Generate v4 identifiers in SQLite so Node tests and Hermes use the same path.
const id = `id TEXT PRIMARY KEY NOT NULL DEFAULT (
  lower(hex(randomblob(4)) || '-' || hex(randomblob(2)) || '-4' ||
    substr(hex(randomblob(2)), 2) || '-' ||
    substr('89ab', (random() & 3) + 1, 1) || substr(hex(randomblob(2)), 2) ||
    '-' || hex(randomblob(6)))
)`;
const timestamps = `
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))`;
const collection = `
  ${id},
  name TEXT NOT NULL CHECK(length(trim(name)) > 0),
  description TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0 CHECK(typeof(sort_order) = 'integer'),
  ${timestamps}`;

export const libraryMigration = `
CREATE TABLE shelves (${collection});

CREATE TABLE decks (
  ${collection},
  shelf_id TEXT REFERENCES shelves(id) ON DELETE SET NULL,
  default_source_language TEXT CHECK(length(trim(default_source_language)) > 0),
  default_meaning_language TEXT CHECK(length(trim(default_meaning_language)) > 0),
  CHECK(id <> '${INBOX_ID}' OR shelf_id IS NULL)
);

INSERT INTO decks (id, name) VALUES ('${INBOX_ID}', 'Inbox');
CREATE TRIGGER protect_inbox_delete BEFORE DELETE ON decks
WHEN OLD.id = '${INBOX_ID}' BEGIN SELECT RAISE(ABORT, 'Cannot delete Inbox'); END;
CREATE TRIGGER protect_inbox_id BEFORE UPDATE OF id ON decks
WHEN OLD.id = '${INBOX_ID}' BEGIN SELECT RAISE(ABORT, 'Cannot change Inbox identity'); END;

CREATE TABLE entries (
  ${id},
  deck_id TEXT NOT NULL REFERENCES decks(id) ON DELETE RESTRICT,
  type TEXT NOT NULL CHECK(type IN ('word','phrase','sentence')),
  source_text TEXT NOT NULL CHECK(length(trim(source_text)) > 0),
  meaning_text TEXT NOT NULL CHECK(length(trim(meaning_text)) > 0),
  source_language TEXT NOT NULL CHECK(length(trim(source_language)) > 0),
  meaning_language TEXT NOT NULL CHECK(length(trim(meaning_language)) > 0),
  source_key TEXT NOT NULL,
  meaning_key TEXT NOT NULL,
  transliteration TEXT,
  notes TEXT,
  example_sentence TEXT,
  example_meaning TEXT,
  ${timestamps}
);

CREATE INDEX shelves_order ON shelves(sort_order, name, id);
CREATE INDEX decks_order ON decks(sort_order, name, id);
CREATE INDEX decks_shelf ON decks(shelf_id, sort_order, name, id);
CREATE INDEX entries_created ON entries(created_at, id);
CREATE INDEX entries_updated ON entries(updated_at, id);
CREATE INDEX entries_deck ON entries(deck_id, created_at, id);
CREATE INDEX entries_type ON entries(type, created_at, id);
CREATE INDEX entries_languages ON entries(source_language, meaning_language);
CREATE INDEX entries_duplicates ON entries(deck_id, source_language, meaning_language, source_key, meaning_key);
`;
