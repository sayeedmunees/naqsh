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
- Keep typed Expo Router routes in src/app. Compose providers and navigation in _layout.tsx. Declare Expo Router JavaScript Tabs in src/app/(tabs)/_layout.tsx. Use Home (index, initial), Library, Practice and Profile in that order. Place detail routes and active practice beside (tabs) in the root Stack. Only the tab group hides the stack header by default. Keep Android Back returning to Home from a secondary tab. Do not add routes for unavailable actions.
- Put reusable components in src/components/ui, tokens in src/constants/tokens.json and bindings in src/constants/theme.ts, hooks in src/hooks and settings context in src/context. Keep screens thin. Use local state and React Context for UI state. Handle loading, empty and failure states explicitly.
- Use expo-sqlite 57.0.7 for durable data, including appearance. Keep typed repositories and ordered migrations in src/db. Enable foreign keys, bind SQL parameters, index lookups and use transactions for related writes. Use stable UUIDs for records and UTC timestamps. Never mirror the database in context.
- Preserve original Unicode text. Store normalized search keys separately. Each entry belongs to one deck. A deck may belong to one shelf. Keep Inbox available and offer a move before deleting populated decks.
- Keep scheduling logic independently testable. Mixed practice respects each direction's due state. Require reveal before either grading action. Commit the rating, schedule and session progress atomically. Prevent duplicate grades and preserve prior state for undo. Free practice leaves due dates unchanged by default.

## SQLite and repositories

- Use database() from src/db/database.ts for naqsh.db. Pass this initialized connection to typed repositories. Hooks may call repositories. Keep SQLite imports and SQL out of screens. The Phase 2A Library UI remains disconnected.
- Append ordered SQL migrations to the list in src/db/settings.ts. Keep new migration bodies in src/db/migrations. Never edit applied versions, reset data or downgrade a newer database. Enable foreign keys per connection. Commit schema and user_version together.
- Use serialized for single operations and transaction for multi-step operations. Call internal, unqueued helpers inside a queued operation to avoid waiting on the same queue. Bind values and allowlist identifiers, sort directions and pagination. Return camelCase domain values and use ISO UTC timestamps.
- Use the reserved INBOX_ID, never its label. Preserve unshelved Inbox and entry languages on moves. Apply default languages only on creation. Deleting a shelf must unshelve its decks. Require moveToInbox or deleteEntries to delete any ordinary deck. Never cascade entry deletion.
- Preserve original multilingual content. Keep both search keys in sync with normalizeSearch. NFC, lowercase, outer whitespace trimming and removal of Arabic U+064B–U+0652 and U+0670 apply to keys only. Use literal instr search. Check duplicate candidates by deck, both languages and both normalized texts without merging. Version and backfill any future normalization change.
- Run node --test tests/*.test.mjs including upgrade, rollback, persistence and navigation tests. Verify the native bridge separately on Android.

## Design and accessibility

- Use NativeWind 4.2.7 and Tailwind CSS 3.4.19 with root global.css, the NativeWind Tailwind preset, Metro wrapper and Babel integration. Share semantic tokens across utilities, themed components, navigation and system bars. Avoid screen-local color literals.
- Treat src/constants/tokens.json as the single source for both approved palettes, typography and dimensions. Tailwind reads it directly. Use literal NativeWind classes such as bg-surface and gap-md. Never construct utility names dynamically. Use useTheme() from src/context/theme-provider.tsx for native props and icon colors. The root alone sets NativeWind appearance and Router theme. Keep system as the default.
- Compose ScreenContainer, AppCard, SectionHeader, EmptyState, AppText, AppInput, AppButton and IconButton. ScreenContainer leaves the bottom inset to JavaScript Tabs. Set inTabs to false elsewhere and account for any native stack header. Keep a single vertical scroll owner. For FlatList, use scroll={false} and put controls in ListHeaderComponent. Use ChoiceGroup for labelled single-selection controls. Keep screen-only choices local and leave unavailable actions visibly disabled. Keep buttons labelled and use semantic foreground/background pairs. Use focus for accessible foreground gold, accent for primary fills and onPrimary for their content.
- Use AppText variants display, brand, title, heading, body, small, caption, label, button, vocabulary and sentence. The last two default to RTL. Use rtl on Arabic inputs, allow multiline content and preserve diacritics and font scaling. Keep the English UI LTR. Check TalkBack radio states, errors and keyboard focus.
- Use the approved sizes in tokens.json. Display 36, bilingual Home brand 22, title 24, heading 18, body and button 14, small and label 13, caption 12, vocabulary 32 and sentence 24. Keep actions and segmented options pill-shaped, icon faces circular at 40 dp within 48 dp targets, cards at 20 dp and inputs at 12 dp. Stack independent pills on narrow screens.
- Use Android system fonts. Use a 4 dp grid with 8 dp steps for larger gaps, 12–24 dp corners and at least 48 dp touch targets. Use Reanimated 4 and Gesture Handler 2 for motion and gestures. Use Lucide with react-native-svg and per-icon imports for actions and Lucide icons on the four JavaScript tabs. Use accent on surface for selected tab icons and labels.
- Use 16 dp screen padding and major gaps, 8–12 dp related gaps, 8 dp helper gaps and 12–16 dp card padding. Use cardBorder only on decorative containers. Keep border and focus for controls.
- Preserve separate press targets and visible faces. AppButton compact, standard and large faces use 32/36/40 dp minimum heights and 2 dp vertical padding, 12/16/20 dp side padding, 13/14/14 dp text and 16/18/20 dp icons. Keep each target at least 48 dp square without overlapping hit slop. Inset the ChoiceGroup track 4 dp vertically within the 48 dp touch row. Use a 40 dp track, 34 dp pills, 3 dp track padding, 13/18 text and 4 dp option gaps. Allow multiline growth and stack when needed.
- Keep the tab bar attached and full width against the screen background. Use tabBarOptions, 22 dp top radii, square bottom edges, 22 dp Lucide icons, 12 dp labels and 4 dp icon gaps. At default scale use 56 dp plus the bottom inset. Router supplies its own bottom padding. Never add the inset again to a tab screen. Forward tab handlers, role, selected state and labels to Pressable through tabButtonProps. Use 80% opacity only while pressed. Avoid ripple effects, animated transitions and layout changes.
- Allow scaling, multiline text and extra space for Arabic marks. Set direction and alignment per field or text block. Keep English navigation LTR. Check mixed scripts, numerals, punctuation and diacritics. Respect reduced motion and provide labelled button equivalents for gestures. Pair semantic colors with text and icons.

## Privacy

- Keep learning, scheduling, settings, search, file processing and backup local and usable offline. No backend, sign-in, ads, analytics, telemetry, cloud sync, paid services or embedded secrets. Request only necessary permissions. Avoid logging vocabulary, notes or file contents.
- Only fetch dictionaries on explicit user action. Validate packages before atomic installation. Keep them separate from naqsh.db and copy saved definitions into user entries. Never upload study data.

## Verification

- Run npm run typecheck, npm run lint and relevant automated checks. Run node --test tests/navigation.test.mjs after route changes. This checks the Android file map and tab declarations without mounting the app. Record exact commands and failures. Never report a device check without running it. Use a physical Android phone, with Expo Go when compatible or a development APK as needed.
- Smoke-test cold launch, navigation, Android back, appearance changes and persistence after process death. Check TalkBack, large text, RTL, reduced motion and offline behavior in a build with a bundled JS asset.
- As features land, test fresh and upgraded databases, constraints, rollback, CRUD, Arabic search and unchanged originals. Test both directions, reveal gating, swipes and buttons, undo, interrupted sessions, active time and statistics against stored events.
- Exercise multilingual file round trips, duplicate previews, malformed restores, formula-safe export, PDF shaping and dictionary integrity/removal. Never ship placeholder statistics.
