# Progressive learning iteration — 17 October 2026

## Delivered
- Real Expo Router routes: four tabs, onboarding, profile, Journey, lesson, completion and review. The old App.tsx screen-switching component is removed.
- Shared lesson blocks: opening question, explanation, key term, source context, timeline, comparison, relationship diagram, reserved image, multiple choice, true/false, short recall, reflection, application and summary.
- Six representative question-based lessons within the existing 20-lesson catalog. All original lesson IDs remain stable. Each Journey starts with an authored sequence; the remaining introductions retain the glossary-backed fallback. References are carried into the lesson and available without backend credentials.
- Today shows a supported recommendation reason, current stage, one dominant lesson action, review count and one discovery. No inferred beliefs or fabricated adaptive claims.
- Journeys show three stages, completed/current/upcoming states and real progress. Completion schedules each taught concept once and shows actual review dates and stage progress.
- Recall requires retrieval before the reference is revealed. Confidence choices schedule one, two, or progressively longer intervals; no model grading or spiritual score.
- Library separates learned, saved, concepts, personal glossary, completed Journeys and concepts needing another look.
- Native Give uses the same validated campaign schema and versioned API. Six-second timeout, malformed-response rejection, published-state validation, and labelled demo fallback. Current totals are shown only when the existing freshness rules permit. Checkout/share links remain provider URLs. Missing licensed images and impact totals are disclosed rather than fabricated.
- Shared Giving schema/appeals/transport live in packages/giving; existing server import paths re-export these definitions.
- Device storage refuses to overwrite unreadable saved data, serialises saves, and only updates visible state after a successful write. Learning transitions run locally for offline reliability; the server retains the same shared calculation functions.

## Validation
Web lint, typecheck, 220 tests and production build passed. Tests cover source IDs, valid lesson sequences, repeat-completion idempotency, multiple concepts, stage progression, older state preservation, confidence scheduling, campaign schema validation, unconfigured API, server errors and timeout cancellation.

Interactive Expo web-renderer check at 390px: completed all onboarding steps; verified selected interests in path reveal; saved a lesson; tested wrong-answer feedback, comparison and transmission diagram; entered recall before revealing reference; completed lesson; saw three memory concepts and 1/5 progress; reloaded and verified persistence; opened Library and early review; selected middle confidence and verified the date; opened native Give with no API origin configured. No donation or share was submitted.

Native bundle export verifies compilation, not physical-device behaviour. Physical iOS/Android testing and signed store builds remain outstanding. Expo diagnostics passed 20/20 checks after the SDK-compatible patch updates. Final iOS and Android bundle exports and mobile typecheck passed.

## Next tutor integration boundary
`LessonTutorRequest` carries action, lessonId, blockId, sourceIds and optional learner text. Actions: explainDifferently, giveExample, compareViews, evaluateRecall, askFollowUp, identifyMisconception. `LessonTutor` is a provider-independent interface only. Existing FutureTutor and Qalma agent infrastructure remain. No paid provider, SDK or external tutor was added or called.

## Remaining limits
- Device-local progress, no cloud sync or notifications.
- Six authored representative lessons; broader curriculum needs specialist review. Remaining lessons are introductory glossary sequences.
- Image block deliberately reserves space for reviewed assets; no invented historical imagery or maps.
- Campaigns fall back to pending-review demo listings if unconfigured/unavailable. Remote success/error paths are unit-tested; no hosted credentials were provisioned.
- Existing mobile dependency audit reports 26 advisories (7 moderate, 19 high); resolve before a store release.
- Marketing site and existing public deployment are not a native app delivery channel. This iteration does not change the landing design.

The next iteration is documented in [adaptive-learning-iteration.md](./adaptive-learning-iteration.md): migrated preferences, teaching variants, resume, shared scheduling and constrained Tutor support.
