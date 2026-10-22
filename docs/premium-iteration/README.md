# Premium learning iteration — founder testing build

Baseline: `9efb4ef`, branch `codex/mobile-product-foundation`. The commit containing this report is the delivery commit (use `git rev-parse HEAD` for its full SHA).

This is a substantial core-flow pass, not a declaration that every beta gate is closed.

## Product changes and before/after

| Surface         | Before                                              | This iteration                                                                                                                                                              |
| --------------- | --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Today           | Similar competing panels; opaque logo background    | Transparent locked artwork, gold-edged primary task, finite lesson/recall/review framing, gentle return copy, review-only task wording                                      |
| Lesson          | Navigation could fall below the content             | Fixed Leave/Save header and Continue/Previous footer; position saved before moving; written answers explicitly session-only                                                 |
| Recall          | Reference retrieval and continuation were ambiguous | Attempt with hidden reference → explicit compare → learner words and reference together → self-check → completion; keyboard dismissed at reveal                             |
| Sources         | Direct external navigation                          | Native source detail first, author/institution, lesson context, expandable provenance, secondary original link; failed opening leaves details available with selectable URL |
| Disagreement    | Prominent separate utility                          | Optional More context inside Sources; underlying data retained                                                                                                              |
| Help            | Separate authored and model controls                | One help sheet with authored-first actions; gated semantic fallback only for supported actions; no open chat                                                                |
| Journey         | Hardcoded five-lesson totals                        | Totals from curriculum, variable-sized stages, current-stage emphasis and future-stage hierarchy                                                                            |
| Completion      | Long lesson heading dominated                       | Short completion statement, connected concepts, actual progress and next review, fixed return action, permission to stop                                                    |
| Onboarding      | No method introduction                              | First-run Learn → Recall → Review → Remember explanation with persisted acknowledgement                                                                                     |
| Depth           | Extra disclosure could lead with disagreement       | Attached reading context and why-it-matters for deeper learners; existing literal/usage context for other lessons                                                           |
| Recovery        | Invalid saved data blocked learning indefinitely    | Confirmed fresh start only after exact raw data is copied privately on-device; failed backup prevents overwrite                                                             |
| Navigation/type | Text-only tabs, weaker hierarchy                    | Native image tab icons, editorial serif hierarchy, clearer body/label scale; existing Arabic presentation retained                                                          |

The logo is rasterized directly from the approved source-backed SVG, not redrawn. No historical artwork or quotations were invented. Existing source-grounded pilot material is reused; this is not a new curriculum release. Restrained entrance motion respects Reduce Motion; no reward currency or piety scoring.

## Tutor and trust

- Authored explanations, examples and deeper context work without a model or credentials. Missing attached material abstains.
- `EXPO_PUBLIC_CONTEXTUAL_TUTOR_ENABLED` controls mobile visibility. The API requires both `QALMA_MOBILE_TUTOR_ENABLED` and `QALMA_TUTOR_RELEASE_APPROVED` for the semantic path.
- Existing authenticated product-agent checks, durable quota controls and canonical source validation remain intact. Native authenticated sessions are still a release dependency; no bypass added.
- Recall is self-comparison by default. No claim of live semantic evaluation in this test build. No paid/live model test was performed.
- Source-grounded content and source metadata checks do **not** mean a Qalma lesson has qualified specialist review. Specialist review remains pending. No scholar-reviewed status was invented.
- No credentials, payment settings, production database changes or external analytics collector were added.

## Native QA evidence

Tested on a regular iPhone 17 simulator, iOS 26.0, using a locally compiled native app, not just web export. No physical-device or Android-native testing is claimed.

Verified: Today and tab navigation; actual saved Journey progress; complete hadith lesson; previous idea; fixed safe-area controls; quiz feedback; source detail opening/closing; long source title and scrolling; hardware-keyboard text entry; software-keyboard text entry with primary action visible; keyboard dismissal and reference reveal; explicit self-check; completion; app termination/relaunch with retained progress; app reinstall during native rebuild without losing saved learning.

Still unverified natively: largest accessibility text sizes, full VoiceOver traversal, swipe-back interruption, fresh-install onboarding/method tutorial, malformed-state confirmation UI, forced external-browser failure. Recovery failure ordering, legacy migration, recall phase boundary, authored fallback and external-link failure have automated coverage. These are not substitutes for native interaction testing.

Screenshots: [Today](today.png), [Journey](journey.png), [explanation](lesson.png), [Recall](recall.png), [Recall with keyboard](recall-keyboard.png), [comparison](compare.png), [source detail](source.png), [completion](completion.png). Screenshots are of the tested native simulator, not generated mockups.

## Scope intentionally held

- Notifications remain unscheduled. The brief explicitly puts OS reminders after stable native QA; remaining accessibility/first-run checks mean that gate is not fully closed. No notification permission request was added.
- Retention analytics remains a strict consent-gated event contract without network collection. No collector destination, consent rollout or retention policy was configured. Do not claim D1/D7 dashboards are live.
- No new AI-generated Journeys. Planned families are visibly unavailable and require claim/source mapping, rights review, editorial checks, specialist review and recall/accessibility QA.
- No mascot added. Recommendation: let Qalma guide through language, typography, progress and quiet motion first. An abstract path motif can be explored later without modifying the locked logo.
- No cloud sync, subscriptions, payment custody, social features, open chat or child mode.

## Remaining work, ranked

**P0 before broad/paid beta:** finish native accessibility/first-run/recovery tests; secure native authentication before enabling semantic Tutor; obtain qualified content review appropriate to release claims. Dependency advisories remain documented separately; this is not a security clearance.

**P1:** real consented notifications after native gate; configured privacy-safe retention collector; stronger authored examples for nonpilot lessons; physical-device and Android-native QA. Missing authored help safely abstains today.

**P2:** secure account/progress sync before charging users; curriculum expansion after editorial gates; store bundle identity/signing and distribution setup. `com.anonymous.qalma` is a local development identifier, not a claimed App Store identity.

## Local run

Use this working copy, not the older `/Users/elinajat/qalma` clone:

```sh
cd '/Users/elinajat/Documents/ChatGPT/New project/apps/mobile'
npm install
npx expo run:ios --device
```

Select a regular iPhone simulator. Metro serves the development bundle; this is not a public app-download URL. The successful native build can also be opened from Device Hub if Expo's legacy Simulator activation fails. The build and installation can succeed even when that final activation step reports an AppleScript/System Events error.

## Legacy profile and future sync

The seven obsolete fields (relationshipToIslam, ageRange, knowledgeLevel, goals, dailyMinutes, optionalRegions, learningStyles) have no current downstream consumers. They are no longer collected/restored by mobile onboarding or generated by buildProfile. Parsing older profiles strips those fields; interests, depth, terminology preference and Journey choices remain. Learning progress is a separate state object and is retained. The next successful save writes the normalized profile.

Before paid release, add authenticated user-owned progress storage with server-enforced ownership, versioned migration and conflict resolution for offline updates. Keep sensitive personalisation device-local unless the learner explicitly opts in. Provide export/deletion and test reinstall/device-change recovery. Never use religious answers as analytics identifiers.

## Verification results

- Repository lint: passed.
- Root TypeScript and mobile TypeScript: passed.
- Vitest: 22 test files, 301 tests passed, including learning and Tutor suites.
- Production Next.js webpack build: passed.
- Expo iOS, Android and web exports: passed.
- Expo Doctor: 20/20 checks passed.
- Native iOS Debug build: succeeded, zero errors, one Expo-generated warning. Installation and manual launch verified. Expo CLI’s final window-activation step failed; the app itself builds, installs and launches through Device Hub/simctl.

Tests added cover recall reveal gating, previous navigation, variable Journey lengths, backup-before-reset and backup failure, method-state migration, legacy-profile normalization, authored help/abstention, and original-source opening/failure/invalid URL handling. Existing Tutor gates remain covered by the existing suites. UI source opening was verified natively; no new automated UI claim is made for disagreement disclosure or first-run onboarding.
