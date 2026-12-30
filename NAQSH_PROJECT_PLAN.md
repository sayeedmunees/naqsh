# Naqsh Cards (نَقْش)

> Make every word a lasting impression.

Status: Phase 0 product decisions confirmed, 26 December 2026. See ROADMAP.md for Phase 1 progress. Name selected for development; public trademark clearance remains outstanding.

## Confirmed product decisions

- Theme: use the documented black and gold palette and Android system fonts. Support dark, light and system preferences.
- Library: both shelves and decks, plus All entries view. Shelves group decks; a deck may be unshelved.
- Practice: mixed direction by default; forward and reverse remain selectable.
- First downloadable dictionary: Arabic–English. Manual entry supports arbitrary language pairs.
- Grading: reveal before grading; both swipe and buttons disabled until the answer has been revealed.
- Offline-first, free, ad-free, no sign-in. No backend, cloud services, analytics or tracking.
- Four main tabs: Home, Library, Practice, Profile.

## Product definition

Android-first, free, ad-free, open-source vocabulary and sentence flashcards for language learners. Built primarily for the developer's own Arabic learning, with multilingual support from day one. Learning, storage, scheduling, and file import/export operate locally without sign-in. Network access is optional for downloadable dictionaries. Personal learning data stays on the device.

License is AGPL-3.0-or-later. Developer [Sayeed Munees](https://sayeedmunees.vercel.app) maintains [Naqsh Cards](https://github.com/sayeedmunees/naqsh.git). Expo slug and scheme are naqsh. Android package ID is io.github.sayeedmunees.naqsh. Dictionary datasets, fonts and other third-party assets retain applicable licenses and attribution.

## Design system

Use Android system fonts and the assessed NativeWind conventions, spacing and component architecture documented in AGENTS.md.

Dark colors are #101114, #202126, #E6D4A8, #F4F1E8 and #A5A5AD for background, surface, accent, text and secondary text respectively. Approved light equivalents are #F8F7F3, #FFFFFF, #92702F, #202126 and #66666E. Keep semantic pairs covered by automated contrast tests. Correct/incorrect semantic feedback uses separate green and red tokens, with text and icons as well as color. No gradients, illustrations or decorative badges necessary.

Use theme tokens, not feature-local hardcoded colors; system/light/dark preference; 20 dp cards, 12 dp inputs, pill actions and segmented controls, 40 dp circular icon faces inside 48 dp targets, 4 dp spacing grid with 8 dp steps, consistent typography and icon set. Large, readable Arabic text, multiline cards, right-to-left text direction for Arabic fields without forcing entire app into RTL when English UI is selected. Support large device text sizes and reduced motion. Keep touch targets at least 48 dp.

Phase 1E uses the following size/line-height pairs with Android system fonts. Display 36/46, bilingual brand 22/34, title 24/32, heading 18/24, body 14/20, small and label 13/18, caption 12/18, button 14/20, Arabic vocabulary 32/56 and sentence 24/44. Preserve scaling and allow wrapping.

Apply 16 dp screen padding and major gaps, 8–12 dp related gaps and 12–16 dp card padding. Decorative card borders use #E7E4DB in light mode and #303137 in dark mode. Keep input and focus outlines distinct. Compact, standard and large action faces are 32, 36 and 40 dp at normal scale with a minimum 48 dp touch target. Segmented controls use a 40 dp track, 34 dp pills, 3 dp visual insets and 4 dp gaps inside 48 dp touch rows. Stack options at narrow widths or large font scales.

## Navigation and screens

Phase 1C provides the screen layouts below with empty states. Home opens practice setup. Library view and practice choices are local. Profile appearance persists in SQLite. The root Stack hosts Expo Router JavaScript Tabs and will host detail screens as they are implemented. Phase 2A provides the repository layer. Screen integration, collection actions and sessions remain scheduled for later phases.

Four bottom tabs, Home (default), Library, Practice, Profile. Secondary screens: entry editor, deck/shelf detail, dictionary search/download management, session summary, settings detail, import/export preview. Add Entry action is prominent on Home and Library. Hide bottom navigation during active practice to minimize accidental exits.

### Home
- Daily review summary with due and new item counts; Start Practice and resume interrupted session if applicable.
- Home quick actions are Add Entry and Dictionary. Keep import and export under Profile → Data.
- Recent decks, review streak and today's progress; avoid duplicating every Profile statistic.
- Useful first-run empty state and optional local onboarding (choose learning and meaning languages).

### Library
- All entries list with source text and meaning visible together; search, sort and filter by type, deck, language, tags or review status.
- Decks group related vocabulary, optional shelves group decks. Confirmed shallow hierarchy: shelf -> decks -> entries; an entry belongs to one deck, deck may be unshelved, and Inbox is a default deck. Do not implement arbitrary nesting or multi-deck membership initially.
- Add/edit/delete entries and decks; move entries; merge or skip duplicates only after preview; bulk selection for move/export/delete with appropriate confirmation.
- Entries can be words, phrases or sentences. Required source and meaning text; optional transliteration, notes, examples and tags. Source and meaning languages inherited from deck but may be explicitly selected. Support multiline fields, Unicode, Arabic diacritics and normalization for search without altering original text.

### Practice
- Configure due-only daily review, selected deck or shelf, and free practice. Direction: source -> meaning, meaning -> source, mixed (default). Mixed selects eligible directional cards, honoring each direction’s independent due state; do not simply alternate and ignore scheduling. Optional limit per session.
- Tap to flip; swipe right or Know it; swipe left or Don't know. Require the answer to be revealed at least once before grading; buttons offer equivalent accessible action. No answer typing, strict string grading, AI or audio required for v1.
- Independent scheduling state for each direction; two ratings map to FSRS Again/Good. Persist review events and schedule changes atomically, undo by restoring the previous state, avoid double-rating and lost sessions. For missed cards, use scheduler-determined repeat time, not an infinite session loop. Free practice is separate and does not change scheduled due dates by default.
- Summary: count reviewed, known/unknown, time, practice missed items; preserve progress when backgrounded, interrupted or app closed. Use monotonic active-duration measurement and exclude inactive/background time.

### Profile / Settings
- Total entries (words/phrases/sentences), active decks, due cards, reviewed cards, directional mastery, active study time, daily streak and review history. Avoid conflating two directions with two vocabulary entries. Label retention/accuracy carefully (self-reported recall, not fluency).
- Preferences: learning languages, theme (system/light/dark), default practice direction, new cards and review limits, optional reminders, haptics, pronunciation (optional only if supported locally), dictionary manager, import/export, backup/restore, about, privacy, source code, licenses, app version.
- Local profile only, optional display name; no account or avatar requirement.

## Technical foundation

- React Native, Expo SDK 57, strict TypeScript, NativeWind v4, Tailwind CSS 3 and Android system fonts. Verify dependencies with npm and Expo checks.
- Expo Router JavaScript Tabs with Home as the index in src/app/(tabs). The full-width attached surface has 22 dp top corners and square bottom corners. Allow 56 dp plus the system bottom inset at default scale. Use 22 dp Lucide icons, 12 dp labels and a 4 dp gap. Back returns from secondary tabs to Home. Press feedback uses 80% opacity with no ripple, highlight or movement.
- SQLite via expo-sqlite, with SQL migrations and parameterized queries, transactions, foreign keys, indexes. SQL is the query language; SQLite is the on-device database. No remote SQL server. Start with direct typed repositories; adopt ORM only if it fits Insaat conventions or solves real complexity.
- Use React state and Context for transient UI state; SQLite is sole source of truth for permanent data. Do not mirror whole database in global state.
- Gesture Handler/Reanimated for swipes and flips; ts-fsrs for scheduling; Expo FileSystem/DocumentPicker/Sharing for local file handling; Expo Print for PDF export if compatible. Install only when a feature needs them, verify SDK/dependency support. Select an XLSX parser based on license, maintenance, mobile compatibility and memory use. PDF import engine is a separate feasibility milestone.
- Use the physical Android device, Expo Go when supported, and EAS development APK when native modules require it; no initial Android Studio requirement. F-Droid reproducible source-build compatibility must be assessed before release.

## Implemented storage through Phase 2A

Migration 1 creates settings (key, value). Migration 2 adds the following tables in naqsh.db without resetting settings. All library records have UUID identifiers and ISO 8601 UTC created_at and updated_at timestamps. SQLite generates new version 4 UUIDs. Schema version changes and DDL share one transaction.

- shelves contain name, optional description and sort_order.
- decks contain an optional shelf_id, name, optional description, sort_order, optional default_source_language and default_meaning_language. Deleting a shelf sets shelf_id to NULL and preserves its decks and entries.
- entries require deck_id, type (word, phrase or sentence), source_text, meaning_text, source_language and meaning_language. Optional fields are transliteration, notes, example_sentence and example_meaning. source_key and meaning_key are separate from original text. Language tags are structurally validated and canonicalized through Intl.getCanonicalLocales. Deck defaults fill missing languages at creation only.
- An omitted deck selects Inbox. Its fixed UUID is independent of its editable name. The migration inserts it once. Triggers block deletion and ID changes. A check keeps it unshelved. Entries use ON DELETE RESTRICT to prevent accidental loss. Deleting an ordinary deck requires explicitly transferring entries to Inbox or deleting the entries first in the same transaction.
- Search keys use NFC, lowercase, removal of Arabic marks U+064B–U+0652 and U+0670, then trimming. Preserve hamza, letter distinctions, internal whitespace, punctuation and original text. SQLite instr searches both keys literally, including percent and underscore. General substring searches can scan the filtered rows. The indexes support collection order, parent lookups, type, languages, date sorting and exact duplicate candidates.
- Duplicate candidates match both language tags and both keys within a single deck. Matches can coexist. Entry lists support deck, shelf, type and language filters with created, updated, source or meaning order and UUID tie-breaking. Pages default to 50 rows with a maximum of 500. Counts distinguish total decks from user decks.

## Planned data model additions

- tags and entry_tags (optional later if needed).
- cards: id, entry_id, direction (unique per entry+direction), scheduler state, due_at, last_review_at, scheduling version; FSRS parameters serialized or explicit per selected library version.
- study_sessions: id, mode, optional scope, started_at, ended_at, active_duration_ms, completion state.
- review_logs: id, session_id, card_id, rating, reviewed_at, previous/next scheduler state for audit and undo.
- dictionary_metadata: language pair, source, dataset version, license, checksum, path, install status.

Use UUIDs and UTC timestamps; add schema version/migrations, foreign keys, indexes and deterministic backup format. Deleting a deck must offer moving its entries to Inbox or explicitly deleting them; practice history should be handled consistently. Stable record IDs and timestamps simplify migrations. Dictionary storage is separate from naqsh.db.

## Import, export and dictionaries

- Import CSV/TSV, XLSX and JSON. Let users choose source/meaning columns, optional fields and target deck. Unicode-safe, support quoted multiline CSV fields; validate rows, preview duplicates, report invalid rows, transactionally import. Offer downloadable blank template.
- Export selected entries/decks or entire library in CSV/TSV, XLSX, JSON and PDF. PDF export must render Arabic correctly (embedded/available licensed fonts, RTL and shaping verified on device). Sanitize spreadsheet formula-like values on export to prevent formula execution. No remote processing.
- PDF import: first support structured, text-based bilingual PDFs only with explicit column/line pairing and editable preview, no guaranteed arbitrary-PDF conversion. Scanned or complex PDFs and OCR deferred unless feasible offline. Preserve the original text and correct extraction errors during preview; never silently create broken cards.
- Full backup/restore includes user data and scheduling, not downloaded dictionaries. Versioned JSON or SQLite backup format with schema validation, explicit overwrite/merge behavior and restore tests. Keep portable vocabulary exports separate from complete backups.
- Downloadable dictionaries are per language pair. Evaluate open datasets (e.g. Wiktionary-derived Kaikki or FreeDict) with licenses and coverage verified; preprocess outside the app into indexed SQLite packages, publish manifest including version, size, hash and attribution. Download only on user action, validate checksum and format, install atomically, allow delete/re-download. Search offline; normalize Arabic diacritics and presentation forms carefully. Copy selected definitions to entries so removing a dictionary cannot remove saved vocabulary. No server runtime needed for dictionary search.

## Delivery roadmap and acceptance gates

1. Foundation: set up Expo and placeholder routes (1A), shared theme and preferences (1B), navigation (1C) and physical-device UI refinements (1D and 1E). Gate: app opens on physical Android, theme toggles and persists, no errors; commit.
2. SQLite and Library: migrations, repositories, entry/deck/shelf CRUD, sorting/search. Gate: data still exists after process restart and Arabic text renders correctly; tests; commit.
3. Practice: flip/swipe, both directions, session flow and independent FSRS state, undo and persistence. Gate: ratings, due dates, and undo work on actual device; interrupted sessions recover; tests; commit.
4. Home/Profile: real due counts, stats, settings, study duration, empty/error states. Gate: statistics reconcile with database; no fake/demo values in release; commit.
5. Import/export/backup: CSV first, then XLSX, JSON backup, PDF export and PDF import feasibility. Gate: round-trip data including Arabic, multiline and duplicates; restore malformed data safely; commit.
6. Dictionaries: one Arabic-English package first, downloadable and removable, all search/add functionality offline. Gate: no network needed once installed, attribution visible, downloaded/partial files handled safely; commit.
7. Release: accessibility, RTL, performance, offline test, airplane-mode testing, dependency and license audits, privacy statement, README, release APK, website. Gate: clean signed APK, repeatable build instructions, exported backup tested. GitHub Releases first; Play Store and F-Droid later, plan signing strategy before public release. Do not publish under a name not legally cleared.

## Development rules for Codex

- Work one phase at a time in the Naqsh repo; inspect existing files before changing anything; explain scope and test results. Never access Insaat or unrelated local projects.
- Match Insaat naming, reusable components and package approach from the existing assessment; avoid speculative architecture and duplicate styles.
- Avoid unrelated dependencies/major upgrades. Use lockfile and compatible versions; explain any deviation from Insaat.
- Never introduce mandatory network, accounts, telemetry, ads, cloud, hardcoded credentials or paid dependencies without explicit decision.
- Prefer typed domain functions, shared components, explicit loading/empty/error states, migrations and parameterized SQL. No mock stats in production.
- Tests: SQLite CRUD/migrations and relationships, FSRS directional grading/undo, Arabic normalization, CSV/XLSX/PDF import/export paths, backups, app smoke tests, gestures/accessibility. Never claim physical-device tests ran if they did not.
- Commit after verified milestones; maintain README, ROADMAP and third-party attribution. Do not push/publish releases without user direction.

## Remaining checks before implementation and release

- Before closing Phase 1, verify launch, appearance persistence, Arabic text and navigation on a physical Android device.
- Before PDF import implementation: validate an offline parser and test structured bilingual PDFs; prioritize reliable CSV/XLSX imports and PDF export first. No universal parser promised.
- Before distribution: confirm signing strategy, third-party licenses and brand clearance.

Phase 0 product scope is finalized. Follow ROADMAP.md for implementation sequencing.
