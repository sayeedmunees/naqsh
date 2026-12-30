# Naqsh Cards (نَقْش)

*Make every word a lasting impression.*

Naqsh Cards is a free, open-source Android vocabulary and flashcard project for multilingual learners. The goal is to let learners save words, phrases and sentences and review them offline.

## Development status

Version 0.1.0 is the Phase 1A foundation. Home opens first. Home, Library, Practice and Profile are placeholder routes. The design system, saved preferences, database schema, library, scheduling, dictionaries and file tools are planned. See the [roadmap](ROADMAP.md) and [project plan](NAQSH_PROJECT_PLAN.md).

## Offline first

The app is designed to keep personal learning data on the device. Core use will require no network connection, account or backend. There are no ads, analytics or tracking. Optional dictionary downloads are planned, starting with Arabic–English.

## Stack

Expo SDK 57, React Native, React, strict TypeScript and Expo Router Native Tabs. The foundation includes NativeWind v4, Tailwind CSS 3, Android system fonts, Reanimated, Gesture Handler, React Native SVG, Lucide and expo-sqlite.

## Development

Use Node.js 24 (24.21.0 used for setup), npm 11 and a physical Android phone. From a checkout of [sayeedmunees/naqsh](https://github.com/sayeedmunees/naqsh), run

```sh
npm ci
npm start
```

Scan the Metro QR code using an Expo Go client compatible with SDK 57 on the same network. For a phone connected through ADB, use `npm run android` instead. If the client lacks a required native module, use a compatible development build. Metro connectivity is for development.

Check that Home opens and that tapping each tab displays its matching label. Run the automated checks from the project root.

```sh
npm run typecheck
npm run lint
npx expo install --check
npx expo-doctor
```

## Project and license

[Sayeed Munees](https://sayeedmunees.vercel.app) · [Source repository](https://github.com/sayeedmunees/naqsh.git) · Android ID `io.github.sayeedmunees.naqsh`

Naqsh Cards is licensed under the [GNU Affero General Public License](LICENSE), version 3 or any later version (`AGPL-3.0-or-later`). Third-party components retain their respective licenses.
