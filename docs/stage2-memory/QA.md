# Stage 2 verification

## Automated

- Repository lint: passed.
- Repository TypeScript (including Next type generation): passed.
- Mobile TypeScript: passed.
- Vitest: **388 passed across 26 files**. Stage 2 adds 31 tests covering neutral/positive/struggled evidence, family weighting, misconception recurrence, self-assessment limits, spaced strengthening, decay, recovery, cross-lesson/depth identity, duplicate/privacy protections, backwards-clock behavior, initial/success/struggle scheduling, DST, bounded backlog, authored provenance, session persistence, non-punitive completion, mismatched submission rejection, migration, completion preservation, consistency, overnight resume, activity variation, budget exhaustion and prerequisite priority.
- The existing daily-ritual assertion was updated from two items to three available items within the new five-item budget. No other existing assertions were weakened.
- Expo Doctor: **20/20 passed**.
- iOS, Android and web exports: passed; repeated after the final session-selection change.
- No native dependencies/configuration changed in Stage 2. Native checks used the already compiled, successfully built Stage 1 development binary with the Stage 2 Metro bundle. A separate Stage 2 native compilation is not claimed.

## Native iOS observed

Device: iPhone 17 simulator, iOS 26.0.

- Existing 10 completed lessons remained intact after loading/upgrading the saved snapshot.
- Today offered a finite five-concept Review session.
- Matching was answered incorrectly; explanatory feedback appeared with a Next idea action. No retry was forced.
- The app was closed/relaunched. Reopening Review resumed at **2 of 5**, with the submitted first item retained.
- The remaining matching and authored misconception items were completed.
- Completion showed **5 ideas revisited, 4 reinforced, 1 returning sooner**.
- Read-only inspection of answer-free storage confirmed 14 concept-memory records, five session items, five saved results, one completed-session archive, and no raw text/answer fields in interaction history.
- Maximum accessibility text was still enabled from Stage 1. Matching controls were operated through native accessibility labels, and the correction screen was visually inspected at that size. This is a representative smoke check, not comprehensive accessibility certification.
- Native testing caught a stray whitespace text node in the initial loading fragment; it was removed and the subsequent flow continued without that warning.

The saved session began before the within-session variation improvement, so its duplicate matching/misconception payloads intentionally remained unchanged on resume. New-session variation is covered by the deterministic test.

## Not verified / carryover

- A full VoiceOver speech/focus-order pass, Android runtime and physical-device checks were not performed.
- Reduce Motion was enabled during earlier testing, but a fresh complete Stage 2 motion comparison was not performed.
- Full maximum-text coverage across all interaction families and software-keyboard cases remains open.
- Fresh representative screenshots and a full recording from Stage 1 remain undelivered. No frozen capture has been included as evidence.
- An attempt to restore simulator preferences was interrupted by a ScreenCaptureKit audio/video capture failure. Larger Accessibility Sizes at maximum and Reduce Motion may remain enabled on this simulator; normal settings restoration is not claimed.
- No hosted backend, payment or semantic Tutor behavior was activated or tested.

## Limitations

The model is an explainable configurable heuristic, not a validated measure of total Islamic knowledge. UTC day boundaries are explicit; clock authenticity cannot be guaranteed offline. Prerequisite priority is exposed through explicit inputs; final curriculum prerequisite wiring belongs to Stage 3. Progress aggregators are available for later UI, not a redesigned Progress screen.

Existing authored content constrains variation. Some Stage 1 concept annotations cover multiple concepts, so an activity's target evidence is broader than a fully edited concept-specific question bank. No new claims were authored to fill missing variants. Legacy standalone SM-2 APIs remain for compatibility; the new native session flow uses concept memory.

No learning outcomes, saved progress or Review results are mocked. Automated fixtures are synthetic test data only. Upstream dependency advisories documented in Stage 1 remain unresolved; this iteration does not change dependencies.
