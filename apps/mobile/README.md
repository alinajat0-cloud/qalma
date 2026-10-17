# Qalma mobile foundation

Expo SDK 58 / React Native, targeting iOS and Android. Run from this directory:

```sh
npm ci
npm start
# or npm run ios / npm run android with a simulator installed
npm run typecheck
npx expo export --platform ios --platform android
```

Set `EXPO_PUBLIC_API_URL=https://<your-preview-host>` in a local `.env` to connect the same Next.js backend. This is a public origin, never a credential. No keys are required for the bundled demo. Never put provider secrets or service-role credentials in EXPO_PUBLIC variables.

The app imports `../../packages/learning`: onboarding, profiles, journeys, sourced glossary/lesson data, Today selection, completion, review scheduling and milestones. Device storage uses one versioned AsyncStorage document. Completion/review run the shared pure functions locally for reliable offline progress. The same transitions remain exposed by `/api/v1/learning` for future clients. The API computes state but does not persist it. The app uses its bundled catalog, not remotely updated lesson content. Give renders campaigns from `/api/v1/give` natively, with a validated demo fallback. Source context is bundled and opens the original source links. No new AI tutor is integrated.

This is a foundation, not a store release: no account/cloud sync, push notifications, native billing, signed binaries, EAS project, store IDs, or developer account submission. Native layout is implemented but physical-device and simulator QA remains required. AsyncStorage is local app storage, not encrypted secure storage. Content awaits specialist editorial review. Dependency audit advisories from Expo's transitive toolchain remain; do not apply the suggested major-version downgrades blindly.

See `../../docs/mobile-product-iteration.md` for routes, lesson blocks, progression and validation of the latest iteration. `npm run web` runs the same React Native screens for local interaction review; it is not the marketing website.
