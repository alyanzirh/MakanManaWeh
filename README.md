# Nak Makan Mana

An app for picking a nearby restaurant when you can't decide where to eat. Set how far and what you're craving, and it peels restaurants away like the layers of a kuih lapis until one is left.

It used to be called MakanManaWeh. The repo, the Expo slug and the package ID (`com.anmsarchives.makanmanaweh`) still use that name on purpose: the Google Places key and the EAS project are tied to them.

## How it works

1. **Onboarding** — quick intro to what the app does.
2. **Location permission** — asked with context up front, before the OS prompt.
3. **Setup** — pick a search radius, a cuisine, and how many layers (restaurants) to start with.
4. **Search** — nearby restaurants are pulled from the Google Places API (New) within your filters.
5. **Peel** — restaurants slide off one by one until only the winner is left. Skippable, and skipped when the phone is set to reduce motion.
6. **Result** — see the winner, open it in Maps, peel again, or change your answers.

Edge cases are handled explicitly: zero results for the current filters, location permission denied (with a way to retry), and returning users who already granted permission skip straight past the ask.

## Tech stack

- [Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/) / React Native 0.88, TypeScript
- [Expo Location](https://docs.expo.dev/versions/v58.0.0/sdk/location/) for foreground location
- [Google Places API (New)](https://developers.google.com/maps/documentation/places/web-service/nearby-search) (Nearby Search) for restaurant data — needs an API key, see below
- `react-native-svg` for the mascot
- Grandstander via `@expo-google-fonts`

## Getting started

Restaurant search needs a Google Places API key. Copy `.env.example` to `.env` and fill it in:

```
EXPO_PUBLIC_GOOGLE_PLACES_API_KEY=your-key-here
```

Create the key in a Google Cloud project with billing enabled and **Places API (New)** turned on. Restrict it to that API (and to the Android app's package name + signing SHA-1 if you ship Android), and set a daily quota and a budget alert. Anything prefixed `EXPO_PUBLIC_` is bundled into the app, so never reuse this key elsewhere.

For EAS cloud builds, `.env` is not uploaded — add the same variable to the build environment:

```bash
eas env:create --name EXPO_PUBLIC_GOOGLE_PLACES_API_KEY --environment preview --visibility sensitive
```

```bash
npm install
npm start
```

Then scan the QR code with **Expo Go** on your phone (iOS/Android), or press `i` / `a` in the terminal for a simulator/emulator.

```bash
npm run ios      # iOS simulator
npm run android  # Android emulator
npm run web      # web (limited — built for mobile)
```

## Tests

```bash
npm run test:unit
```

Checks the peeling order and pace. Takes about a second.

```bash
npm run test:web
```

Builds the app for web and checks error messages, asking for location, the peeling, and the Maps link in a real browser. It takes about a minute. Google Places responses are mocked, so it needs no API key and uses no quota. It uses Edge on Windows and Chrome elsewhere; set `TEST_BROWSER` (`msedge` or `chrome`) to change that. Native-only behavior still needs a real device.

## Project structure

```
App.tsx                   # screen-state machine driving the whole flow
src/screens/               # one component per screen (Onboarding, Setup, Spin, Result, …)
src/components/            # PeelStack, Mascot, Layer, Button, Chip, MessageScreen, FadeIn
src/hooks/                 # useFilters, useLocation, useWheel
src/services/               # Google Places restaurant search
src/theme/                  # colors, typography, component tokens
tests/web/                  # browser tests (npm run test:web)
```

## Status

Actively in development — see [MakanManaWeh-ROADMAP.md](./MakanManaWeh-ROADMAP.md) for the current build phase and what's next (App Store deployment, tests, optional features).
