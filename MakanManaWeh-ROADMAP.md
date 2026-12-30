# Nak Makan Mana — Roadmap

> Called MakanManaWeh until the December 2026 rebrand, which also replaced the
> spinning wheel with peeling kuih lapis layers. Older entries below describe
> the app as it was then.

An app for picking a nearby restaurant: filter by search radius, cuisine and
number of layers, then peel until one is left. Built with Expo/React Native, using the
Google Places API (New) for restaurant data.

## Current status (as of this doc)

- [x] Feature set defined: radius / cuisine / restaurant-count filters + spin wheel
- [x] Core screens built: main wheel screen, filter sheet, result card
- [x] Rewritten from native SwiftUI to Expo/React Native (Windows-only dev, no Mac)
- [x] Restaurant search via Google Places API (New) — switched from Overpass
      (free public servers were overloaded/unreachable); needs an API key
- [x] Project scaffolded (`create-expo-app`), dependencies installed
- [x] Renamed and rebranded to MakanManaWeh throughout
- [x] Claude Code connected to the project folder via Claude Desktop
- [x] First clean run confirmed in Expo Go (no build errors)
- [x] App icon + splash screen
- [x] Web version published at https://nak-makan-mana.expo.app — the main way
      to use the app, on an iPhone from the Home Screen
- [ ] Apple Developer Program enrollment ($99/yr — required before TestFlight/App Store)

## Phase 1 — Design
*Where: chat with Claude*

- [x] Finalize visual style (colors, typography, wheel look) — design tokens
      in `src/theme/theme.ts`, Fredoka/Quicksand type, mascot-based icon set
- [x] Sketch onboarding / first-launch flow (location permission priming
      screen before the OS prompt, so users understand why you're asking)
- [x] Decide on app icon concept and name-in-App-Store — mascot icon
      (`src/components/Mascot.tsx`), cropped tight on cream rounded-square

## Phase 2 — Build
*Where: Claude Code, in the MakanManaWeh folder*

- [x] Confirm the app runs cleanly end-to-end in Expo Go — all 7 screens +
      PermissionDeniedScreen built and reviewed live in Expo Go, screen by screen
- [x] Handle edge cases: zero results (EmptyScreen), search service down or
      slow (15 s request timeout in `restaurantSearch.ts`), location permission
      denied (PermissionDeniedScreen, auto-detects when granted later)
- [x] Location lookup timeout: `useLocation.ts` gives up after 12 s, falls
      back to a last known position up to 30 minutes old, otherwise shows
      ErrorScreen with a retry (done in Phase 3; device check listed there)
- [x] Polish wheel label overlap for 12+ restaurants — resolved by swapping
      the pie wheel for a reel mechanic (`DecorativeWheel`/`Reel`), which has
      no per-slice legibility limit; wheelSize caps raised to 6/10/15
- [x] Add app icon / splash screen assets — mascot-based icon, adaptive
      icon, splash, and favicon all replaced from Expo defaults

## Phase 3 — Test
*Where: your phone (Expo Go), Claude Code for build errors*

> Note: Expo Go shows its own "Experience needs permission" relay prompt on
> top of the real OS permission dialog. If a permission check keeps reading
> `denied` even after Settings is correctly set, check whether Expo Go's own
> relay prompt was also approved — this layer doesn't exist in a standalone/
> EAS build, so it's a testing-only artifact.

Bugs fixed:

- [x] Failed searches show the real reason and a retry (ErrorScreen), instead
      of looking like zero results
- [x] The same restaurant no longer appears twice on the reel when fewer than
      5 are found, on both Spin and Result
- [x] "Open in maps" links to the exact branch, using the Google place ID
- [x] The location permission screen's button works on web (phones unchanged)

Automated tests:

- [x] Web build works from the repo (`npm run web`), used for testing
- [x] Browser tests for errors, location, the reel and the Maps link:
      `npm run test:web`, with Google responses mocked

Still to check on a real device:

- [ ] Location timeout with no GPS fix (airplane mode, indoors), including the
      last known position fallback, which the browser tests don't cover
- [ ] "Open in maps" on a chain restaurant opens the right branch
- [ ] "Open settings" on the location permission screen
- [ ] Manual pass through every filter combination
- [ ] Test in an actual dense city area vs. a sparse suburb — place coverage
      and cuisine labels vary by region
- [ ] Test with location permission denied, and with it revoked mid-use

Open decisions:

- [ ] Whether to skip the spin when only 1 restaurant is found
- [ ] (Optional) Add Jest unit tests for pure logic (haversine distance,
      cuisine place-type mapping) — `jest-expo` is the standard setup

## Phase 4 — Deploy
*Where: terminal / Claude Code, App Store Connect*

Web comes first, because the main goal is using the app on an iPhone without an
App Store release. iOS and Android stay ready in the code.

### Web

- [x] iPhone Home Screen setup: icon, name and full-screen mode (`public/`)
- [x] Published with EAS Hosting at https://nak-makan-mana.expo.app
      (30 December 2026). Public to anyone with the link, not listed in search
- [x] Separate Google key that only works from that address, kept in
      `.env.production.local` (not in git)
- [x] Nearby Search limited to 30 requests a day, shared by everyone using it
- [ ] Check on a real iPhone: Safari, Home Screen, location, notch and bottom
      bar, opening Maps and coming back

To publish an update, run these, checking the preview link before the last one.
Real searches only work on the main address, so expect them to fail on a preview:

```bash
npx expo export --platform web
npx eas-cli deploy
npx eas-cli deploy:alias --prod --id <id from the preview link>
```

### Android

- [x] Test builds from 3 November 2026 kept for now, along with the original
      Google key they use. They have the old name and design
- [ ] New test build with the new design and an Android-only Google key, then
      retire the original key

### iOS

- [ ] Enroll in the Apple Developer Program
- [ ] `eas build --platform ios` — cloud-compiled, no Mac needed
- [ ] Internal TestFlight round (yourself, maybe a few friends)
- [ ] App Store Connect listing: screenshots, description, privacy
      nutrition label (declare location use)
- [ ] `eas submit --platform ios` → App Store review

## Phase 5 — Review & Iterate
*Where: chat with Claude, for planning the next cycle*

- [ ] Watch real usage / feedback after launch
- [ ] Use `eas update` for JS-only fixes — ships over-the-air, no new App
      Store review needed
- [ ] Revisit this roadmap, add the next batch of features

## Future Enhancements

Not scheduled to a phase yet — ideas to pull in during Phase 5 review.

- [ ] Favorites / recently-picked history
- [ ] Dark mode support — currently light-only
      (`userInterfaceStyle: "light"` in app.json)
- [ ] **"Pick your N" swap/review screen** — designed (Turn 9 concept,
      `MakanManaWeh-design/handoff-to-cc/project/MakanManaWeh Concepts.dc.html`)
      but not wired into the app. Only triggers when the search returns more
      restaurants than the wheel-size cap (e.g. 15 found, "some" caps at 10)
      — lets the user swap which ones land on the wheel before spinning,
      via a checklist UI (icon circle, name, cuisine · distance, live
      count like "8 / 8"). See `turn13-final-screens.png` in the design
      folder for how it fits alongside the 7 shipped screens.
