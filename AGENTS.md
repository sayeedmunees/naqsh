# Naqsh Cards (نَقْش)

Make every word a lasting impression.

## Working agreement

- Read [the project plan](NAQSH_PROJECT_PLAN.md), [the roadmap](ROADMAP.md) and affected files before editing. Work one phase at a time. Respect the scope of the current request.
- Work exclusively in Naqsh. Never access Insaat or unrelated projects. Use the assessment recorded here. Avoid nested repositories, nested applications and unrelated plugins.
- Use npm and track package-lock.json. Check the SDK matrix and peer ranges before installing. Prefer Expo-compatible native module versions. Explain departures from Insaat and defer packages until needed.
- Keep the README, roadmap and asset attributions current as work lands. Report changes, checks run and gaps. Commit verified milestones when authorized. Never push or publish without explicit direction.
- Naqsh Cards uses AGPL-3.0-or-later. Its slug and scheme are naqsh and its Android ID is io.github.sayeedmunees.naqsh. Track licenses for code, icons, fonts and datasets separately.

## Architecture and code

- Use Expo 57.0.34, Router 57.0.32, React 19.2.3, React Native 0.86.3 and strict TypeScript 6.0.3. See ROADMAP.md for all direct versions. Follow Insaat's kebab-case filenames, PascalCase components, camelCase functions, named types and use-prefixed hooks. Use @/* for src/* and @/assets/* for assets/*.
- Keep typed Expo Router routes in src/app. Compose providers and navigation in _layout.tsx. Declare Native Tabs in src/app/(tabs)/_layout.tsx. Use Home (index, initial), Library, Practice and Profile in that order. Place active practice outside the tab bar.
- Put reusable components in src/components, tokens in src/constants/theme.ts, hooks in src/hooks and settings context in src/context. Keep screens thin. Use local state and React Context for UI state. Handle loading, empty and failure states explicitly.
- Use expo-sqlite 57.0.7 for durable data, including appearance. Keep typed repositories and ordered migrations in src/db. Enable foreign keys, bind SQL parameters, index lookups and use transactions for related writes. Use stable UUIDs for records and UTC timestamps. Never mirror the database in context.
- Preserve original Unicode text. Store normalized search keys separately. Each entry belongs to one deck. A deck may belong to one shelf. Keep Inbox available and offer a move before deleting populated decks.
- Keep scheduling logic independently testable. Mixed practice respects each direction's due state. Require reveal before either grading action. Commit the rating, schedule and session progress atomically. Prevent duplicate grades and preserve prior state for undo. Free practice leaves due dates unchanged by default.

## Design and accessibility

- Use NativeWind 4.2.7 and Tailwind CSS 3.4.19 with root global.css, the NativeWind Tailwind preset, Metro wrapper and Babel integration. Share semantic tokens across utilities, themed components, navigation and system bars. Avoid screen-local color literals.
- Preserve Insaat's dark background #101114, surface/selection #202126, accent/tint #E6D4A8, text #F4F1E8 and secondary text #A5A5AD. Test the proposed light equivalents #F8F7F3, #FFFFFF, #92702F, #202126 and #66666E for contrast in Phase 1B. Default to system, persist the preference and react to OS changes in system mode.
- Start with Android system typography and Insaat's ThemedText variants. Use an 8 dp grid, 12–24 dp corners and at least 48 dp touch targets. Use Reanimated 4 and Gesture Handler 2 for motion and gestures. Use Lucide with react-native-svg and per-icon imports for actions and tinted template icons for native tabs.
- Allow scaling, multiline text and extra space for Arabic marks. Set direction and alignment per field or text block. Keep English navigation LTR. Check mixed scripts, numerals, punctuation and diacritics. Respect reduced motion and provide labelled button equivalents for gestures. Pair semantic colors with text and icons.

## Privacy

- Keep learning, scheduling, settings, search, file processing and backup local and usable offline. No backend, sign-in, ads, analytics, telemetry, cloud sync, paid services or embedded secrets. Request only necessary permissions. Avoid logging vocabulary, notes or file contents.
- Only fetch dictionaries on explicit user action. Validate packages before atomic installation. Keep them separate from user.db and copy saved definitions into user entries. Never upload study data.

## Verification

- Run npm run typecheck, npm run lint and relevant automated checks. Record exact commands and failures. Never report a device check without running it. Use a physical Android phone, with Expo Go when compatible or a development APK as needed.
- Smoke-test cold launch, navigation, Android back, appearance changes and persistence after process death. Check TalkBack, large text, RTL, reduced motion and offline behavior in a build with a bundled JS asset.
- As features land, test fresh and upgraded databases, constraints, rollback, CRUD, Arabic search and unchanged originals. Test both directions, reveal gating, swipes and buttons, undo, interrupted sessions, active time and statistics against stored events.
- Exercise multilingual file round trips, duplicate previews, malformed restores, formula-safe export, PDF shaping and dictionary integrity/removal. Never ship placeholder statistics.
