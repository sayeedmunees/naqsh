export type LanguageCode = string;
export type EntryType = "word" | "phrase" | "sentence";

type RecordInfo = { id: string; createdAt: string; updatedAt: string };

export type Shelf = RecordInfo & {
  name: string;
  description: string | null;
  sortOrder: number;
};

export type Deck = Shelf & {
  shelfId: string | null;
  defaultSourceLanguage: LanguageCode | null;
  defaultMeaningLanguage: LanguageCode | null;
};

export type Entry = RecordInfo & {
  deckId: string;
  type: EntryType;
  sourceText: string;
  meaningText: string;
  sourceLanguage: LanguageCode;
  meaningLanguage: LanguageCode;
  transliteration: string | null;
  notes: string | null;
  exampleSentence: string | null;
  exampleMeaning: string | null;
};

export type UpdateShelfInput = Partial<Omit<Shelf, keyof RecordInfo>>;
export type CreateShelfInput = UpdateShelfInput & Pick<Shelf, "name">;
export type UpdateDeckInput = Partial<Omit<Deck, keyof RecordInfo>>;
export type CreateDeckInput = UpdateDeckInput & Pick<Deck, "name">;
export type UpdateEntryInput = Partial<Omit<Entry, keyof RecordInfo>>;
export type CreateEntryInput = UpdateEntryInput & Pick<Entry, "type" | "sourceText" | "meaningText">;
export type DeckDeletion = "moveToInbox" | "deleteEntries";

export type Page = { limit?: number; offset?: number };
export type LibraryQueryOptions = Page & {
  deckId?: string;
  shelfId?: string;
  type?: EntryType;
  sourceLanguage?: LanguageCode;
  meaningLanguage?: LanguageCode;
  search?: string;
  sortBy?: "createdAt" | "updatedAt" | "source" | "meaning";
  direction?: "asc" | "desc";
};
