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

The workspace did not expose .git or README.md during setup. A README was created. Verify the original checkout, main branch and origin before committing. Never reinitialize Git to resolve a missing checkout.

## Phase 1B — Appearance and shared components

- Centralize dark and light tokens from AGENTS.md. Test contrast, system appearance changes, navigation colors and system bars. Persist the selected mode through a minimal SQLite preferences migration and settings context.
- Build shared text, surface and button components. Use Android system type size/line height pairs 14/20, 16/24, 32/44 and 48/52. Check Arabic glyphs, diacritics, RTL fields, font scaling and touch targets.

## Phase 1C — Navigation and Android verification

- Finish native tab icons, labels, selected states, safe areas, Android back behavior and reusable screen structure. Add the appearance control in Profile.
- On a physical Android phone, verify Home on cold launch, four working destinations, OS theme changes, explicit overrides after force-stop and Arabic shaping. Record device, OS, client and results.

**Phase 1 gate** — Clean tooling checks and error-free physical launch with persistent appearance. Record results before an authorized milestone commit.

## Phase 2 — SQLite and Library

Extend migrations and repositories for shelves, unshelved decks, Inbox, entries and directional cards. Add All entries, create/edit/delete, moves, search, sort and filters. Support arbitrary language pairs and optional metadata.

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
