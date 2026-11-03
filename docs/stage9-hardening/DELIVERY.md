# Stage 9 — hardening evidence

Status: **IN PROGRESS — no launch sign-off yet.** Updated 3 November 2026.

The owner cannot provide physical devices during this iteration. Physical iPhone/Android evidence remains outstanding, not simulated or inferred. Android native tooling is not installed in the inspected SDK location. Android exports do not count as an APK/release-device test. Stage 10 has not started.

## A. Device matrix

| Device | OS | Build | Evidence | Status |
|---|---|---|---|---|
| Qalma Stage 4 QA, simulated iPhone 17, `9AFAB912-8549-4354-8D13-A34E566B6015` | iOS 26.0 | Existing development build | Returning Library displays 1 learned lesson | Observed; release flow pending |
| Stage 9 Fresh QA, simulated iPhone 17, `D1DA7108-903B-4D7C-B05E-3FEDC78D55D2` | iOS 26.0 | Native Release, no Metro | Fresh onboarding, lesson, upgrade/resume, Review, Guide, all seven Give contexts | Verified flows below; full matrix incomplete |
| Real iPhone | — | — | None; owner unavailable | Outstanding |
| Android device/emulator | — | — | No connected device or installed adb found | Outstanding |

Device Hub initially returned `noWindowsAvailable` and `timeoutReached`. After the owner opened the window it exposed the running Library and saved progress; subsequent menu inspection also timed out. A window-access failure is tooling evidence, not evidence of an app crash.

## B–D. Fresh install, returning learner, migration

Fresh-install Release welcome/account notice → five introduction panels → adult/preferences gate → recommended Journey → Today verified on the isolated iPhone 17/iOS 26.0 simulator `D1DA7108-903B-4D7C-B05E-3FEDC78D55D2`. Onboarding artwork and the intentional interactive-learning fallback rendered. A blank welcome-video region persisted beyond the eight-second clip: see Q. After progressing to lesson step 4/8, force-quit, install-over upgrade and relaunch restored Today’s continue action and exactly step 4/8. No onboarding replay occurred. Existing recovery/memory/profile migration suites are retained. No learner state was erased to obtain a fresh install.

## E–F. Performance and asset optimization

Approved originals remain unchanged. No derivative/compression changes have been made without physical decode measurements. `scripts/audit-mobile-export.ts` records actual export bytes, compiled bundle sizes, source-map module sizes, largest approved assets and duplicate media hashes. Source-module size is not a compressed bundle contribution; packaged bytes are not resident memory. Physical startup/frame-time/battery/memory claims are not made.

## G. Lifecycle

Release force-quit/install-over/relaunch persistence is verified for a mid-lesson learner. Full background/foreground, OS-kill and Review lifecycle matrices remain pending. Static review: video is muted/non-looping, stops on background/blur, and visual receipt storage is separate from learning completion. Storage writes complete before state is published to UI; failed writes return false. Recovery preserves a local copy before reset. These code findings do not replace native lifecycle tests.

## H–I. Accessibility and Reduce Motion

Computed contrast: emerald/ivory 8.83:1, charcoal/ivory 14.90:1, locked Path text `#56574F`/ivory 6.60:1. Gold/emerald is 4.36:1, below 4.5:1 for small text: immersive eyebrow and legacy Give metadata now use locked ivory (8.83:1). Large gold word-map headings retain gold, as do decorative accents. Gold/ivory is 2.02:1 and must not carry essential small text.

Native Reduce Motion was enabled during Path, lesson, Guide and Give checks. Text Size was raised from 3 to 10: Path text wrapped and scrolled, its footer action remained reachable, and Guide close/source actions worked. Text Size was restored to 3 and Reduce Motion to off. VoiceOver was enabled and its focus indicator observed, but attempted swipe traversal did not establish reliable focus movement through Device Hub. VoiceOver was restored off. Full VoiceOver/TalkBack traversal and the complete Dynamic Type/keyboard matrix remain unverified; an accessibility tree is not a VoiceOver pass.

## J–M. Interactions, Review, Tutor and Give

Existing Stage 1–8 regression suites retained. New public Give projection tests compare all seven place models, home and project records against existing Stage 7 services. Synthetic eligible records exercise expiry, cancellation, offline and browser failure without money movement. Public snapshot never promotes an unreviewed record; server live check still precedes handoff. No Give project was approved.

Native Release foundation lesson: matching selection/connections/check/locked correct feedback; two authored reveals and completion; incorrect final choice feedback; lesson completion; persisted first-lesson art; Today review prompt and one-day streak text verified. On the next-day returning flow, the full due Review matching loop completed (one concept revisited/reinforced), returning Today to a two-day streak. Guide authored explanation, source-context open/close, and typed explanation comparison worked; the comparison explicitly declined to verify understanding/religious correctness. The simulator used hardware input, so software-keyboard obstruction is not verified. All seven Give place screens showed dated context/sources and no verified donation action; the Uyghur detail used neutral native context. The Give home fallback still describes that neutral treatment as an illustration: minor accessibility-copy follow-up. Full native matrices remain pending. Missing-scene StoryStrip assessment remains future work, as explicitly excluded by Stage 9.

## N. Offline and network

Current learning, artwork, memory scheduling and authored Guide help are bundled/device-local. Mobile cloud sync is unavailable. Semantic Tutor availability remains false. Network dependencies: explicit Give availability check (6-second abort), external source/partner links through OS browser, dormant contextual Tutor API (55-second abort; disabled without configured HTTPS/flag). No polling or background AI was found in mobile source. Network-disabled release startup remains to be exercised.

## O. Release builds

Initial iOS and Android Hermes exports passed. This is not a native Android release build. Clean native iOS Release simulator build and subsequent builds succeeded, including the Stage 8 Expo Video source-compilation setting. App installed and launched on returning and isolated fresh simulators; release onboarding, artwork, lesson interactions and completion ran without Metro. The uncompressed universal simulator `.app` measured 153 MiB, which is not an App Store download or physical-device install size. Source-map exports now pass for iOS, Android and web. Latest final native export: iOS Hermes 3,155,988 bytes (initial 3,857,959); Android 3,143,712 bytes (initial 3,842,791). This reduction follows removal of editorial dependencies, with no artwork changes.

## P. Privacy and bundle leakage

Source inspection found mobile imports of the Give editorial registry and schema through `maturity/service.ts`. No current private review-value exposure was established; the initial `reviewId` literal scan also matched framework `previewId`, so it is not proof of leaked review records. The import boundary nevertheless allowed future editorial records into device code and required correction.

Fix: build-time public projection, type-only server model references, isolated public URL/freshness helpers, and mobile imports of `maturity/public.ts`. Internal registry/schema/policy remain server/build inputs. Expiry derives from existing policy rather than a new trust policy. `give:check` detects stale projections during the production prebuild. Compiled iOS, Android and web bundles pass the forbidden-field/server-prompt scan. All source maps exclude Give editorial service/schema/policy/data and the server Guide prompt. `reviewId` substring initially matched Expo Router’s `previewId`; this false positive was traced to framework source, and exact identifier matching corrected it.

The public `tutor-explain-v1` contract version alone is not a leaked prompt. Scan checks actual server prompt sentences and import paths, not just that shared version label.

## Q. Crash fixes

No new reproducible native app crash established. Fresh-release welcome-video region remained blank while onboarding CTAs stayed functional. Added initial native error-state check and a bounded decorative-video deadline (clip length + 10 seconds, maximum 60 seconds) returning to the supplied static fallback; originals unchanged. The rebuilt release was installed and lesson persistence verified, but the newly bounded video failure itself still needs a fresh playback verification. Development asset middleware now only normalizes local origin-form requests, leaves absolute remote URLs untouched and refuses additional encoded traversal, backslash and control-character inputs. Thirteen middleware tests exercise real configured middleware, upstream delegation and idempotency.

## R. Automated verification

Baseline: 741 tests / 33 files passed. Focused hardening suites: 78 tests / 2 files passed after the projection change. A concurrent full-suite run encountered a PGlite database setup timeout while the native compiler/export were active (742 passed, 15 skipped). This was not counted as a pass. Rerun with `npx vitest run --maxWorkers=2` passed all 757 tests across 34 files. After the final playback tests, the quiet-environment run `npm test -- --maxWorkers=1` passed **764 tests / 34 files** in 13.43 seconds. `npm run lint`, root `npm run typecheck`, and mobile `npm run typecheck` passed. Web production build and native iOS Release build passed. No test was removed or timeout loosened.

## S. Visual regression

Actual Device Hub Release captures are saved in `screenshots/release-lesson.png` and `screenshots/release-guide.png`. They include the simulator frame/settings as evidence and are not product mockups. The complete canonical screen/size regression matrix remains outstanding.

## T. Outstanding gates

Physical device availability is an owner-confirmed limitation. Additionally, until completed, full simulator accessibility/lifecycle/offline flows, software-keyboard coverage, fresh video-failure fallback verification, advanced-interaction matrix and runtime performance measurements remain unresolved gates. Review, basic authored Guide, all seven Give context flows, and final native export privacy scans have passed the checks described above. No supported-device crash or state-loss issue has been established, but evidence is insufficient for launch sign-off. Do not label this conditional pass while these remain.

## U. Significant files

- `apps/mobile/metro.config.js`: narrow asset URL hardening.
- `packages/giving/maturity/{projection,public,common,presentation}.ts`: editorial/public boundary.
- `packages/giving/maturity/publication-projection.json`: generated public records.
- `scripts/build-give-projection.ts`: reproducible projection check.
- `scripts/audit-mobile-export.ts`: actual export privacy/size/module audit.
- `tests/mobile-hardening.test.ts`, `tests/give-maturity.test.ts`: regression coverage.
- Mobile Give imports and two small-text colour changes.

## V. Repository

Repository: https://github.com/alinajat0-cloud/qalma

Branch: `codex/mobile-product-foundation`.

Starting remotely verified Stage 8 commit: `852255866e17ce17e2ca9a93e2ce113a44ef423b`. Hardening implementation checkpoint: `25e2922`. This report intentionally retains IN PROGRESS status; the final delivery message records the remotely verified branch tip. No Stage 10 work or launch sign-off is implied by committing these verified changes.

