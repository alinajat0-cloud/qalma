# Stage 3 — Curriculum architecture and recommended path

## A. Hierarchy

The version-1 curriculum is `Domain → Subject → Journey → Stage → Lesson → Concept`, in `packages/learning/graph`. Typed metadata is separate from lesson substance, presentation depth, and persisted learner state. Domains own subjects; subjects own journeys; journeys own stages; stages contain ordered lesson memberships with `required`; lesson metadata distinguishes primary and reinforcement concepts. Stable IDs remain independent of labels. Journeys/stages/lessons accept concept prerequisites and optional branches.

Eight domains contain the owner's canonical 38 subjects, recorded verbatim in `taxonomy.ts`. Thirty-four subjects are metadata-only planned entries, with no fabricated lessons. The existing twelve web categories remain available at their original URLs through the shared legacy registry and explicit many-to-many compatibility aliases. `schools` maps to Madhhabs and Legal Thought; `character` maps to Spirituality and Tazkiyah. These preserve the existing journey scope rather than splitting learner history across new subjects.

## B. Current content mapping

| Subject | Journey (stable ID) | Stages and unchanged lesson suffixes |
|---|---|---|
| Foundations of Islam | A place to begin (`foundations`) | `foundations-0`: islam, iman; `foundations-1`: tawhid, niyyah; `foundations-2`: ihsan |
| Hadith | Following the thread (`hadith`) | `hadith-0`: hadith, sunnah; `hadith-1`: isnad, matn; `hadith-2`: sahih |
| Madhhabs and Legal Thought | Different paths, shared questions (`schools`) | `schools-0`: madhhab, fiqh; `schools-1`: ijtihad, qiyas; `schools-2`: ijma |
| Spirituality and Tazkiyah | The inner life (`character`) | `character-0`: ikhlas, sabr; `character-1`: tawakkul, dhikr; `character-2`: muhasabah |

Full lesson IDs retain the journey prefix, e.g. `schools-fiqh`. Twelve explicit stage definitions replace array chunking in both path and journey services. Existing stage names and IDs are preserved. All 20 lessons retain their source IDs, content, and concept IDs.

## C. Status and release policy

`ContentStatus` distinguishes planned, authored, source_grounded, reviewed, playable, coming_soon, unavailable. `editorialStatus` independently records draft/source_grounded/reviewed. Strict `isPlayable` requires an actual reviewed playable release. The owner explicitly approved retaining the existing beta lessons despite draft specialist-review status on 27 October 2026. A literal 20-ID allowlist implements that exception; adding a future draft does not automatically release it. Lesson and ancestor release statuses must all permit playback. The native lesson route also checks release status before resolving content.

Nothing is relabelled scholar-reviewed. Empty subjects remain planned. `isVisible`, `isComingSoon`, indexed `released`, and `lessonStates` expose availability separately from completion and memory.

## D. Prerequisites and Review

Prerequisites use stable concept IDs, required/recommended mode, and developing/familiar minimum readiness. They may be attached at journey, stage, or lesson level and are inherited. Stage 2 `prerequisiteReadiness` supplies current memory bands and unresolved struggle. Required unmet concepts block fresh recommendation; recommended unmet concepts expose review suggestions without blocking. A playable saved active lesson resumes first, even if memory has weakened since it began.

Current authored metadata uses only soft context: Hadith for later Hadith stages, Fiqh for later legal-reasoning stages. There are no new hard gates in current beta content. Hard prerequisites are implemented and tested on fixtures. A missing prerequisite with no prior memory is a learning/context need, not a fabricated review card. Due memory receives Stage 2's prerequisite priority boost; review remains limited by its existing budget and saved-session order. Today, daily ritual, and new native Review sessions consume this priority consistently.

## E. Deterministic recommendation

`getRecommendedPath({state,profile,now,index?,releasedBetaIds?,interestedSubjectIds?,preferredJourneyIds?})` returns separate recommendedLearning/recommendedReview, reason, unmet blockers, review concept suggestions, journey ordering, and depth.

Priority: unfinished released saved lesson; primary journey continuation; explicit next-journey metadata after primary completion; future preferred journeys; recent non-optional learning history; active journeys and optional subject preferences; configured foundational default; domain/subject/journey ordering. Within journeys, explicit stage and membership order selects unfinished required eligible lessons. Optional journeys/stages/lessons do not derail the guided route. Hard-blocked candidates are skipped while eligible exploration remains available. Completed content is skipped. Explicit continuation is Foundations → Spirituality → Hadith → Madhhabs, with ordered/readiness fallback rather than a mandatory chain.

Depth changes presentation only. The compatibility `recommendedPath` adapter preserves existing screen contracts, exposes the new API fields, and retains finite-day lesson/review/rest behavior. Future lessons are no longer locked merely because a previous array entry is unfinished. The current UI is not redesigned.

## F. Progress and transitions

`getStageProgress`, `getJourneyProgress`, `getSubjectProgress`, `getDomainProgress` derive completion from actual required membership and persisted lesson completion. Optional stages and lesson memberships do not block completion. Empty planned areas never count as completed. Memory summaries are separate; decay cannot revoke completion. Domain aggregation retains planned areas, so finishing the one live Foundations journey does not falsely mark the whole Foundations domain complete.

`completionTransitions(before,after,now)` exposes newly completed stage/journey IDs; identical snapshots emit none. No stored milestone flags, artwork, animation, or extra streak days are introduced. Indexed ancestor/children/next utilities support later Library and Path work.

## G. Migration

No destructive storage migration or version reset is needed. Existing lesson/concept/source/stage IDs are unchanged; learner profile, completion, active cursor, memory, review sessions, and interaction history keep their current schemas. Graph placement is derived from existing state. Display names and depth do not enter progress identity. Tests cover persistence round trips and state immutability. Existing native learner history was retained during QA.

## H. Validation

`validateCurriculum` checks duplicate IDs and scoped order, reciprocal parent memberships, exactly one stage per lesson, known live content, missing concepts/prerequisites, empty released stages/journeys, explicit next-journey references, required-concept cycles, journey continuation cycles, and released prerequisite providers. The current graph returns zero errors/warnings. Validation runs as part of the test suite; no publishing pipeline is added.

Interactions now accept optional `primaryConceptId` and `supportingConceptIds`. Schema checks require valid referenced, nonduplicated, separate targets. When an explicit primary target exists, new memory evidence credits only it; legacy evidence remains unchanged. Broad legacy interaction mappings are detected by `conceptTargetWarnings` for editorial refinement. Review activities carry their single scheduled target. This is an authoring boundary, not a claim that all old activities have received semantic editorial review.

## I–J. Verification

See `QA.md` for exact commands/results and native evidence. 434 tests across 28 files pass, including 46 new tests beyond Stage 2. Lint and root/mobile typechecks pass. Native iPhone testing verifies preserved progress, explicit stages, guided exploration, return from Review, real lesson completion, and next-stage recommendation.

## K. Limits

- All existing beta lessons remain draft for specialist review, as explicitly approved. No new religious content or specialist approval was invented.
- Thirty-four canonical subjects are planned, not playable.
- Primary concept ownership uses each existing lesson's term; broad legacy interaction targets still need editorial refinement. The optional primary/support architecture is ready, but old historical evidence is not reinterpreted.
- No live hard prerequisites or optional authored branches are added; their behavior is covered by fixtures.
- Native QA is a simulator smoke test, not a full device/accessibility certification. Fresh onboarding, every completion combination, Android runtime, VoiceOver, and a physical device were not exercised in this pass.
- Default Turbopack production build is blocked by this environment’s process/port permission restriction. The documented Webpack production build passes; mobile exports pass for all three targets.
- No UI redesign, new visuals, tutor expansion, payments, publishing workflow, backend migration, or public deployment is included.

## L. Significant files

- `packages/learning/graph/{schema,taxonomy,registry,index,recommend,validate}.ts`: canonical graph, release policy, indexing, readiness, progression, validation.
- `packages/learning/graph/legacy-subjects.ts`, `src/lib/learning/subjects.ts`: existing web category compatibility.
- `packages/learning/{path,services,ritual}.ts`: existing UI and daily-learning adapters.
- `packages/learning/interactions/{schema,engine}.ts`: explicit primary/support target contract.
- `packages/learning/memory/sessions.ts`: review target/priority support.
- `apps/mobile/src/app/review.tsx`, `apps/mobile/src/app/lesson/[id].tsx`: prerequisite-aware Review startup and release boundary.
- `tests/{curriculum-graph,concept-targets,recommended-path}.test.ts`: new graph coverage and guided-exploration regression.

## M. Repository

Repository: https://github.com/alinajat0-cloud/qalma

Branch: `codex/mobile-product-foundation`.

The delivery message records the final commit SHA after a successful push and remote branch verification. This report belongs to that commit, so it does not embed a self-referential hash.
