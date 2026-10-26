# Stage 1 verification

## Automated checks

- Repository lint and TypeScript: passed.
- Mobile TypeScript: passed.
- Tests: 357 passed across 25 files. Includes all 16 interaction variants, malformed authoring, correct/incorrect responses, retries, essential checkpoint gating, self-assessed recall, fixed sequence pieces, all 20 legacy lessons at all three depths, no-writing completion, depth identity, persistence, Review compatibility and existing regressions.
- One concurrent run hit the existing database suite's 10-second setup timeout while the simulator/build was busy. The final single-worker run used a 30-second setup allowance and passed all tests; no database implementation or test assertions were changed.
- Expo Doctor after compatible patch updates: 20/20 passed.
- iOS, Android and web exports after patches: passed.
- Native iOS build before and after compatible Expo patches: passed (`BUILD SUCCEEDED`).

## Native functional checks

On iPhone 17 / iOS 26.0, using the app's native accessibility controls:

| Flow | Observed result |
|---|---|
| Foundation / Hadith | Teaching → comparison → matching → chain explanation → reveal → final check → completion without writing. |
| Comfortable / Hadith | Categorisation → chain ordering → authored misconception → optional retry → summary → final check → direct completion. |
| Deeper / Madhhab | Ordering with a given piece → comparison → source context → final check → short synthesis → self-assessed incomplete understanding → completion. |
| Incorrect answer | Calm explanation; continued without an enforced retry. |
| Legacy / Tawhid | Original teaching and optional reflection → migrated matching check → direct completion. Next Path lesson became Niyyah. |
| Software keyboard | Entered original synthesis, compared with reference and saved self-assessment. |
| Local evidence | Persisted misconception ID, attempt count 2, struggle flags and concept review entries observed. No raw answer field stored. |

Native checks added Madhhab and Tawhid completions to this simulator's existing local learning history. The profile and previous completions were preserved. Hadith was replayed without duplicating its completion count.

## Evidence integrity and pending visual checks

The simulator's screen capture stream froze while its accessibility tree and app storage continued updating. Those stale screenshots/recordings are excluded from this delivery directory. Fresh visual screenshots, a full-flow recording, maximum text / Reduce Motion checks and a cold-relaunch confirmation must be completed after the simulator display is healthy. A frozen image must not be used as evidence of the interaction named in its filename.

A later maximum-text pass reproduced a fixed-header/footer obstruction and an overflowing Save control. The fix moves screen controls into the scrollable content above font scale 1.5 and wraps the lesson header. A touch scroll then visibly reached Continue and Previous at maximum text size. Full interaction coverage at that size remains unverified. Cold reopening preserved the existing 10 completed lessons. The Mac subsequently locked, blocking fresh full-flow evidence and restoration of simulator settings. Larger Accessibility Sizes remains enabled at 100%; Reduce Motion was enabled for testing and still needs restoration.

VoiceOver, physical-device sound/haptics and Android runtime have not been validated. Export success does not substitute for those tests.

## Dependency advisories

`npm audit --omit=dev` reported five high-severity dependency entries, including transitive Expo tooling (`node-forge` and Expo's nested Zod 3). The app's own Zod is 4.6.7. Audit proposed an incompatible Expo downgrade for several entries; no forced downgrade or major-version override was applied. Review these upstream/tooling advisories before a public release. Expo Doctor compatibility passes independently of that advisory report.

## Not mocked

Correctness evaluation, completion, reached-block state, review signals, persistence and depth selection are real deterministic/local implementations. Authored help remains authored; semantic Tutor is not released. No payment or Give change was made.

## Deliberate remaining scope

No new historical map, scholarly-position dispute, narrator chain or source authority claim was authored to demonstrate a widget. Functional map, diagram-label, source-match, relationship and multiple-choice families are tested through synthetic non-curriculum fixtures where no pilot material was added. Stage 2 review intelligence, richer curriculum coverage and specialist content approval remain outside Stage 1.
