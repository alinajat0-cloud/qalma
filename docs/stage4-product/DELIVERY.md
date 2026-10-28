# Stage 4 — Onboarding, Today, Learn and Library

## A. Onboarding

Five short introductory panels explain daily learning, a guided path with exploration, interactions, memory, and honest source context. Introduction can be skipped. The sixth panel collects an adult-beta confirmation, a simple experience choice, independently adjustable Foundation/Comfortable/Deeper depth, and optional domain-cluster interests (up to three areas). Clusters map to canonical Stage 3 subject IDs; no 38-checkbox wall. A final recommendation panel uses Stage 3 before opening Today. Back navigation and persisted step/preferences support interruption and revision.

Profile fields: `onboardingComplete`, `onboardingVersion: 1`, `onboardingStep`, `onboardingAdultConfirmed`, `legacyOnboardingMigration`, `learnerExperience`, `interestedSubjectIds`, `preferredJourneyIds`, plus the preserved primary/active Journey and depth fields. No demographic inference, date of birth, religious-worth score, or extra account system. Six stable illustration keys exist as metadata; no images/video are integrated.

Experience proposes depth; the explicit depth controls can override it. Fresh interests influence the Stage 3 start without making a planned subject playable. Skipped interests use Foundations. Existing progress/current Journey override a fresh-start selection. Completing onboarding routes to Today, not directly past the daily surface into a lesson.

## B. Today

`getTodayModel` owns loading, resume_learning, new_learning, learning_plus_review, review_priority, stage_complete, journey_complete, done_today and no_playable_content. One dominant action is returned, with an optional secondary Review action. Saved unfinished learning wins; otherwise new learning remains primary before today's lesson is complete. Afterwards, remaining bounded Review becomes primary. No further lesson is demanded once the day is complete. Genuine hard blockers can make due Review primary; unavailable foundational evidence produces an explanatory fallback rather than a fake review item.

Actual latest same-day completion is compared with the preceding completion snapshot using Stage 3 transitions. Stage/Journey acknowledgements do not mark the next Journey started and do not repeat yesterday's event. They can coexist with a remaining Review action. Today shows a small Journey/Stage progress snippet and learning consistency, not a catalogue or analytics dashboard. Streak remains meaningful learning activity, never religious worth.

## C. Learn

`getLearnModel`, `getSubjectModel`, and `getJourneySummary` expose indexed domains, canonical subjects, released Journey scope, progress and stable visual keys. The main screen shows a small recommended entry followed by eight domains. Selecting a domain reveals only its subjects; a subject route reveals its Journeys. All 38 subjects are represented. The 34 planned subjects have a clear coming-soon explanation and no Start button, invented lesson count, or fake progress.

Playable Journey exploration records an active Journey without changing the primary one. The existing explicit “Make this my current Journey” action remains deliberate and release-checked. Actually entering a lesson also records exploration, including entry through Path. Invalid subjects/Journeys resolve to safe unavailable messages. Legacy subject aliases remain compatible. Existing Path and Give are not redesigned.

## D. Library

`getLibraryModel` derives four learner-owned sections: In progress, Learned, Review, Saved. In-progress lessons and partially completed Journeys use actual state. Learned lessons and completed Journeys remain revisitable. Saved entries use existing lesson bookmarks; unknown IDs are ignored. Review shows due concepts and a bounded recent-strengthening section with human labels only. It does not expose numerical strength or every attempt. New review actions respect the Stage 2 budget; concepts may remain visible as archive entries without offering another session after the budget.

Simple owned-Journey filters retain a way back to all Journeys. Lesson rows are progressively shown in batches of 20. Empty-state text explains how the archive grows; it is not a substitute discovery feed. Saved sources and a dedicated Progress screen are not added.

Completed lesson revisits now preserve an unfinished cursor elsewhere. New practice can contribute evidence without duplicating completion or switching the main path.

## E. Stage 3 integration

Consumed APIs: `getRecommendedPath`, `curriculumIndex` subject/domain/journey/stage and ancestry lookups, `released`, `getPrerequisites`, `readiness`, `getJourneyProgress`, `getStageProgress`, `completionTransitions`, and canonical compatibility aliases. The recommendation API now defaults optional preference inputs from the persisted profile. No LLM or screen-local recommendation engine is introduced. Journey start destinations respect required readiness and release boundaries.

## F. Stage 2 integration

Today uses the Stage 3 separate learning/Review outputs, which consume Stage 2 finite review selection. Library consumes `getConceptMemoryState` and `selectReviewConcepts`, with real review history for recent strengthening. Today uses `learningConsistency`. Existing session persistence, evidence, scheduling, source boundaries and local privacy remain intact.

## G. Migration and persistence

Valid older profiles are marked onboarding-complete with a legacy migration marker and adult-beta compatibility. Existing depth, primary Journey, progress, memory, active Review, saved lesson cursor, bookmarks and history remain. Existing legacy interest names receive canonical aliases. Invalid preference IDs are filtered; missing/unknown primary Journey and malformed depth/list preferences receive safe defaults. Unreadable whole snapshots still use the existing protected recovery path instead of silently discarding progress.

Hydration validates and migrates the snapshot, persists the normalized result, and only then exposes ready content. Entry and tab routing both consult onboarding completion; Screen's existing hydration/recovery treatment prevents empty-state flashes. Persistent preferences are saved through the existing guarded store, not only React-local state.

## H. Distinct surface jobs

Today returns a finite action and acknowledgement. Learn returns curriculum breadth independent of ownership. Library returns owned content and memory state. Separate selectors and dedicated tests enforce these contracts. The visual system remains the existing locked Qalma palette and components; no new asset library, graphics, paid features, or decorative visual system was added.

## I. Analytics/privacy

Added optional event names: onboarding_started, onboarding_completed, onboarding_depth_selected, onboarding_interest_selected, today_primary_action, learn_journey_opened, library_item_opened. They pass through the existing opt-in sink, which is off by default and has no network transport. Events intentionally include no actual religious interests, experience choice, learner identity, reflections, raw answers or profile payload. Schema rejects extra sensitive properties.

## J–K. Tests and native QA

See `QA.md` for final exact counts, build results, and native evidence. Tests cover all four product contracts plus retained Stage 1/2/3 regression behavior. Native attempts and actual successful interactions are distinguished explicitly; a bundle export is not treated as a native flow test.

## L. Limitations

- Existing beta lessons remain drafts awaiting specialist review; only the owner-approved existing beta release exception applies.
- The 34 metadata-only subjects remain planned. No new religious content was authored.
- Intro/preferences are functional product scaffolding using existing controls, not Stage 8 visual polish. The personal-preference panel scrolls at large sizes; final artwork/video remains absent.
- No search engine, saved-source workflow, dedicated Progress screen, tutor expansion, Give redesign, payment or publishing pipeline.
- Review may be visible in the archive while today's budget is exhausted; no extra session is offered in that state.
- Native and accessibility limitations are stated in QA rather than inferred from typechecks or exports.

## M. Significant files

- `packages/learning/product/preferences.ts`: onboarding, migration, exploration and safe revisit cursor.
- `packages/learning/product/today.ts`: finite Today model and completion acknowledgements.
- `packages/learning/product/discovery.ts`: Learn/domain/subject/Journey models.
- `packages/learning/product/library.ts`: owned archive, filters and readable memory state.
- `packages/learning/model.ts`, `graph/recommend.ts`, `analytics.ts`: persisted preferences, recommendation inputs, opt-in events.
- `apps/mobile/src/state/learning.tsx`: validated migration persistence.
- `apps/mobile/src/app/onboarding.tsx`, `(tabs)/{index,learn,library}.tsx`, `subject/[id].tsx`: product surfaces.
- Entry/tab routing, Journey, lesson and profile routes: safe launch, exploration, archive revisit and preference display.
- `tests/product-surfaces.test.ts`: product logic coverage.

## N. Repository

https://github.com/alinajat0-cloud/qalma — branch `codex/mobile-product-foundation`.

The final delivery message records the exact SHA after push and remote verification, avoiding a self-referential commit hash in this file.
