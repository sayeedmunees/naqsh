# Naqsh Cards (نَقْش) roadmap

[Product plan](NAQSH_PROJECT_PLAN.md) · [Contributor guidance](AGENTS.md)

Phase 0 decisions are confirmed. Naqsh Cards 0.1.0 uses slug and scheme naqsh, Android ID io.github.sayeedmunees.naqsh and AGPL-3.0-or-later. [Sayeed Munees](https://sayeedmunees.vercel.app) maintains the [source repository](https://github.com/sayeedmunees/naqsh.git).

## Phase 1A — Foundation

- Adapted the official expo-template-default 57.0.36 package in the existing root. Preserved existing documentation. Omitted sample screens, web targets and demo assets.
- Configured npm, strict TypeScript, aliases, Expo Router, NativeWind, Metro, Babel, ESLint and the application identity. Included the GNU AGPL text.
- Created a minimal tab group with Home at the index and Library, Practice and Profile beside it. No schema, theme persistence or domain logic belongs here.

### Installed versions

| Packages | Installed versions |
| --- | --- |
| Runtime | expo 57.0.34, expo-constants 57.0.25, expo-font 57.0.4 |
| Runtime | expo-linking 57.0.14, expo-router 57.0.32, expo-sqlite 57.0.7 |
| Runtime | expo-status-bar 57.0.1, expo-system-ui 57.0.4, lucide-react-native 1.97.0 |
| Runtime | nativewind 4.2.7, react 19.2.3, react-dom 19.2.3 |
| Runtime | react-native 0.86.3, react-native-gesture-handler 2.32.0, react-native-reanimated 4.5.1 |
| Runtime | react-native-safe-area-context 5.7.0, react-native-screens 4.26.2, react-native-svg 15.15.4 |
| Runtime | react-native-worklets 0.10.1 |
| Development | @types/react 19.2.18, babel-preset-expo 57.0.17, eslint 9.39.5 |
| Development | eslint-config-expo 57.0.2, tailwindcss 3.4.19, typescript 6.0.3 |

Node 24.21.0 and npm 11.6.0 were used. React DOM matches React to satisfy Router peers. expo-font is explicit to prevent duplicate SDK 58 native modules. App text uses Android system fonts. Router includes Material Symbols for icons. babel-preset-expo is direct so Metro can resolve the NativeWind Babel configuration.

### Verification and limitations

- Passed TypeScript, ESLint, npm ls --all, Expo install --check, Expo Doctor (21/21) and Android Metro export (1,686 modules). Physical Android launch and navigation remain untested.
- npm audit reported 5 high and 6 moderate findings across Expo fingerprinting tools, Router URL parsing and SVG dependencies. npm offered no compatible automatic fix. Review SDK-compatible patches and rerun the audit before release.
- ESLint 9 is deprecated. The current React and import plugins exclude ESLint 10. Recheck peer support before upgrading. Monitor upstream updates for Worklets module resolution and transitive fontfaceobserver deprecations.

The checkout was verified on main tracking origin/main at the start of Phase 1B.

## Phase 1B — Appearance and shared components

Implementation complete. Physical Android checks remain open.

- Added shared palette, type and dimension tokens, NativeWind v4 variables, a single appearance provider and theme-aware navigation, status bar and placeholders. Android controls the system navigation bar through native appearance. Confirm icon contrast in gesture and three-button modes.
- Added AppText, AppButton, IconButton, AppCard, AppInput, ScreenContainer, SectionHeader and EmptyState. Profile has a System/Light/Dark radio group. The temporary brand preview was replaced by the compact Home header in Phase 1C.
- At version 1 the only application table was settings. Migration 1 uses SQLite user_version and a transaction. Missing or invalid appearance defaults to system. Read failures show a retry message on Profile. A failed write keeps the last selection.
- Verified TypeScript, ESLint, SDK alignment, Expo Doctor (21/21), Android export and five Node tests for appearance resolution, migration, reopen, rollback and contrast. The local SQLite adapter does not exercise the Android native bridge. Primary text on gold measures 4.58:1 in light mode and 12.90:1 in dark mode.
- Production audit reported 5 high and 6 moderate findings across the same dependency chains as Phase 1A. Including development dependencies added no findings. Review compatible upstream releases before distribution. No dependency changes in Phase 1B.
- Check startup flash on device. The provider waits for settings and uses the Router splash API where available. Android rendering, keyboard behavior, large text, TalkBack, RTL and persistence after process death still require a phone.

## Phase 1C — Navigation and Android verification

Implementation complete. Physical Android acceptance is pending.

- Root Stack hosts (tabs) with Home as index. Detail routes can be added outside the tabs. Phase 1C initially used Android Native Tabs with Material Symbols. Phase 1E replaces them with JavaScript Tabs.
- Home opens Practice setup and Library. Quick actions remain disabled. Review, progress and recent decks have empty states. The app shows no streak until real data exists.
- Library uses one FlatList with a scrollable header, local All/Decks/Shelves selection and a clearable query. Search has no data source yet. Adding and filtering entries remain disabled.
- Practice has local Daily Review/Free Practice and direction choices. Mixed is the default. Only the entire library is available. Deck, shelf and session start controls remain disabled.
- Profile keeps the SQLite appearance selector and uses empty metric values. Learning and Data are planned settings. About uses package metadata and a user-initiated GitHub link. Phase 1C retained schema version 1.
- Added responsive ChoiceGroup, collection rows and shared collection empty states. Screen content is capped at 720 dp. No package changes. The shared placeholder was removed.
- Checked TypeScript, ESLint, Expo SDK compatibility, Expo Doctor, Android export, five existing appearance tests and a new file-based route test. Node verifies route metadata without rendering native screens.
- Remaining checks include small and large displays, font scaling, TalkBack, Arabic marks, keyboard dismissal, gesture and three-button insets, Back to Home and theme changes without losing the current tab.
- On a physical Android phone, verify Home on cold launch, four working destinations, OS theme changes, explicit overrides after force-stop and Arabic shaping. Record device, OS, client and results.

**Phase 1 gate** — Clean tooling checks and error-free physical launch with persistent appearance. Record results before an authorized milestone commit.

## Phase 1D — Android refinement

- Applied device feedback through shared tokens. Display 36, Home brand 22, title 24, heading 18, body and button 14, small and label 13, caption 12, vocabulary 32 and sentence 24. Kept Android font scaling and Arabic line spacing.
- Standard actions use a 48 dp minimum, 20 dp icons and pill corners. Icon buttons are 48 dp circles. Stacked groups use separate pills. Cards and inputs retain moderate radii.
- Router 57 Native Tabs and the installed Android tabs host expose no supported per-corner background radius. Kept the attached native bar. The later approved switch to JavaScript Tabs is recorded under Phase 1E.

- Pre-database validation passed TypeScript, lint, SDK checks, Expo Doctor (21/21), six tests, Android export and Git whitespace checks. The revised styling awaits device acceptance.

## Phase 2A — Vocabulary database foundation

Implementation complete at the repository level. The screens remain disconnected.

- Transactional migration 2 preserves settings and adds shelves, decks, entries and a protected unshelved Inbox. Deck defaults apply only to new entries. Foreign keys preserve children on shelf deletion and restrict occupied deck deletion.
- Typed repositories provide CRUD, moves, explicit deletion strategies, atomic bulk operations, counts, literal multilingual search, filtering, stable pagination and duplicate lookup. No sample data, cards or review tables.
- The Node suite includes 22 tests across database, appearance, contrast and routing. Verify upgrade over an existing install without clearing app storage. Check saved appearance, Inbox identity, foreign keys, SQLite RETURNING and language canonicalization on the Android runtime. Device testing remains open.

## Phase 1E — Compact UI and JavaScript Tabs

- Replaced Native Tabs inside the unchanged root Stack. Kept Home first, all four paths, initial-route Back behavior and the SQLite-backed theme. The attached bar is 56 dp plus the bottom inset at normal scale, has 22 dp top corners and uses Lucide Home, BookOpen, Layers and UserRound.
- Set 16 dp screen padding and major gaps, 8–12 dp related spacing and 12 dp standard card padding. Cards use separate subtle outlines. Buttons separate 32/36/40 dp faces from 48 dp minimum touch targets. A 40 dp segmented track surrounds 34 dp pills inside a 48 dp hit row.
- Pressed tabs use 80% opacity without Android ripple or movement. Home has equal-width Add Entry and Dictionary actions that stack as needed. Import and export remain planned under Profile → Data.
- Reduced nested empty-state padding and shortened Practice helpers. Preserved two-column study metrics and local settings. Schema 2 and the disconnected Library remain unchanged.
- Automated coverage includes route metadata, inset calculations, button and typography tokens, contrast, persistence and database integrity. Physical checks remain open for rounded corners, hardware Back, system navigation modes, font scaling, TalkBack, Arabic marks and keyboard behavior.

## Remaining Phase 2 work

- Connect Library queries, collection counts, search, filters and pagination to the existing views.
- Add shelf and deck editors, safe deletion choices and move controls.
- Add multilingual entry editing, duplicate preview and explicit bulk actions. Verify Arabic display, restart persistence and recovery on Android. Directional scheduling belongs to a later practice milestone.

**Gate** — Verify migrations, relationships, deletion choices, search normalization and exact Arabic text after process restart.

## Phase 3 — Practice

Validate ts-fsrs compatibility. Add due, scoped and free sessions, mixed by default with forward/reverse options. Map Don't know to Again and Know it to Good. Add flip, reveal-gated swipes and buttons, scheduler-controlled repeats, undo, session recovery and summary. Measure active time with a monotonic clock.

**Gate** — Verify independent due dates, atomic grading, duplicate prevention, undo, free practice and interruption recovery on Android.

## Phase 4 — Home and Profile

Add due/new counts, resume, quick actions, recent decks, progress, local preferences and history. Distinguish entries from directional cards and self-reported recall from fluency.

**Gate** — Reconcile totals, streaks and active time with stored events. Check empty and failure states without sample values.

## Phase 5 — Local files and backup

Start with CSV/TSV, then XLSX and JSON. Review parser licensing and memory use. Include templates, mapping, validation, duplicate preview, transactional import and formula-safe export. Add versioned full backup/restore including schedules and excluding dictionary packages. Verify Arabic PDF export. Evaluate offline structured bilingual PDF import separately with editable preview. Defer OCR.

**Gate** — Round-trip Arabic, multiline fields and duplicates. Restore complete backups and reject malformed input without data loss. Document PDF limitations.

## Phase 6 — Dictionaries

Start with a licensed Arabic–English indexed SQLite package. Publish size, version, checksum and attribution. Support explicit download, validation, atomic replacement, offline lookup, saving definitions, deletion and reinstallation.

**Gate** — Test interrupted and corrupt downloads, visible attribution and airplane-mode lookup. Saved entries survive dictionary removal.

## Phase 7 — Release

Audit accessibility, RTL, performance, permissions, dependencies and licenses. Complete privacy statement, README, build instructions and website. Resolve name clearance, package identity and signing strategy before public distribution. Assess reproducible F-Droid builds.

**Gate** — Verify a clean signed APK in airplane mode and restore an exported backup. With explicit release authorization, target GitHub Releases first. Play Store and F-Droid follow later.
