# Naqsh Cards (نَقْش)

*Make every word a lasting impression.*

Naqsh Cards is a free, open-source Android vocabulary and flashcard project for multilingual learners. The goal is to let learners save words, phrases and sentences and review them offline.

## Development status

Version 0.1.0 includes the compact Phase 1E application shell and Phase 2A database foundation. Home opens first. Explore Library views, change practice setup and use Profile → Appearance. Empty states reflect the absence of learning data. Disabled actions and settings marked in development are planned. Choose System (default), Light or Dark. SQLite schema 2 preserves appearance settings and adds shelves, decks, a built-in Inbox and multilingual entries. Library screens are not connected to these repositories yet. Scheduling, dictionaries and file tools are planned. See the [roadmap](ROADMAP.md) and [project plan](NAQSH_PROJECT_PLAN.md).

## Offline first

The app is designed to keep personal learning data on the device. Core use will require no network connection, account or backend. There are no ads, analytics or tracking. Optional dictionary downloads are planned, starting with Arabic–English.

## Stack

Expo SDK 57, React Native, React, strict TypeScript and Expo Router JavaScript Tabs. The foundation includes NativeWind v4, Tailwind CSS 3, Android system fonts, Reanimated, Gesture Handler, React Native SVG, Lucide and expo-sqlite.

## Development

Use Node.js 24 (24.21.0 used for setup), npm 11 and a physical Android phone. From a checkout of [sayeedmunees/naqsh](https://github.com/sayeedmunees/naqsh), run

```sh
npm ci
npm start
```

Scan the Metro QR code using an Expo Go client compatible with SDK 57 on the same network. For a phone connected through ADB, use `npm run android` instead. If the client lacks a required native module, use a compatible development build. Metro connectivity is for development.

Check Home → Start Practice, Android Back to Home, the Library selectors, search keyboard and Profile settings. On Profile, select a fixed appearance, force-stop and reopen the app, then switch to System and change Android dark mode. Check Arabic marks on Home with large text. Verify the rounded, attached tab bar with gesture and three-button navigation, and check that Back returns to Home. Run the automated checks from the project root. The Node tests use local SQLite and do not require a phone.

```sh
npm run typecheck
npm run lint
node --test tests/*.test.mjs
npx expo install --check
npx expo-doctor
```

## Project and license

[Sayeed Munees](https://sayeedmunees.vercel.app) · [Source repository](https://github.com/sayeedmunees/naqsh.git) · Android ID `io.github.sayeedmunees.naqsh`

Naqsh Cards is licensed under the [GNU Affero General Public License](LICENSE), version 3 or any later version (`AGPL-3.0-or-later`). Third-party components retain their respective licenses.
