# Stage 1 learning engine

## Boundaries

`packages/learning/interactions` contains the content contract, deterministic evaluation, legacy adapter, completion rules, and local learning-evidence reducer. React Native renders those contracts in `components/interaction.tsx`; it does not decide correctness or scheduling independently. Existing lesson-block rendering supplies comparisons, chains, timelines, manuscript and term presentations. No second visual teaching engine was introduced.

No new dependencies were added. Expo and Expo Router received SDK-compatible patch updates required by Doctor. The brand, navigation, Path policy, Give, and agent release gates remain intact. Two Today labels now say “short check” rather than promising mandatory Recall.

## Content contract

Every interaction declares an ID, stable concept IDs, source IDs, prompt, explanatory feedback, depth, required/optional status, review eligibility, and optional essential-checkpoint status. Payloads form a Zod-validated discriminated union:

- Choice: single choice, multiple choice, best summary, misconception, comparison.
- Assignment: matching, categorisation, diagram labels, source matching, concept relationships, basic map points with a labelled alternative.
- Reconstruction: ordering, sequence, isnad, with optional given/fixed pieces.
- Exploration: meaningful tap-to-reveal explanations.
- Synthesis: short recall with a reference and explicit learner self-assessment.

IDs and answer references are validated, including unique items and complete permutations. Malformed activities display an editorial-check message and cannot silently count as completed. No drag gesture is required. At accessibility font scales above 1.5, screen headers and footers join the scrollable content so fixed controls cannot consume the reading area; the lesson header wraps. Map coordinates are optional authored positions, not inferred historical geography.

`objectives` maps learning goals to suitable interaction families. The migration adapter uses explicit block semantics and selected pilot IDs; selection is deterministic, not random.

## Migration and depth

Existing glossary concept IDs are stable identifiers already used by Review. They remain unchanged; titles never become identifiers. All 20 existing lessons resolve at all three depths.

Legacy multiple choice and true/false become typed interactions. Lessons without an existing quiz receive a meaning-versus-context matching check using the existing glossary fields. Original written Recall remains available as an optional exercise. The normal final check offers direct completion and a separate optional writing action. Existing spaced Review still supports writing.

Four pilots—Foundations/Islam, Hadith/Hadith, Fiqh, and Madhhab—reuse their existing comparison and relationship blocks. Foundation uses explicit matching and reveal support. Comfortable uses assignment/reconstruction and the authored chain-reliability misconception. Deeper adds comparison, reconstruction and required synthesis with qualification/context. These are pedagogical depth variants of one lesson, not separately rewarded lessons.

Depth switching keeps original completed lessons and concept IDs. In-progress reached-block keys and interaction results are scoped by lesson and depth. A new depth resumes at its first incomplete step. Removed legacy block IDs safely return to the beginning. Completion remains idempotent.

## Completion and feedback

Required teaching must be reached, required interactions attempted, and the final check completed. An incorrect objective answer normally permits progression after explanatory feedback. An explicitly essential objective checkpoint can require a correct retry; no pilot is configured as such. Free-text answers are never matched to a reference string or machine-scored. The learner compares and selects incorrect, incomplete, acceptable, or strong understanding.

## Evidence and privacy

`interactionHistory` records lesson/activity/concept IDs, type, depth, correctness (nullable for exploration/self-assessment), understanding, attempt count, response duration, struggle, review eligibility, authored misconception IDs and timestamp. `lessonReached` records reached teaching blocks. Schema defaults migrate existing snapshots without clearing progress.

Raw answers and religious reflections are not persisted or sent. Existing opt-in event infrastructure accepts stable learning event IDs; its default remains no collector/no network transport. Local history is intentionally not a cloud analytics product.

A struggled, review-eligible concept is added to the existing review queue or brought forward; original review objects and scheduling remain compatible. Successful attempts also retain structured metadata. Stage 2 can consume this history without reconstructing raw answers. Stage 1 does not infer beliefs or schools from errors.

## Source limits

All pilot teaching claims, comparisons, definitions and qualifications derive from existing authored lesson/glossary/reading content. The chain remains explicitly illustrative, not an invented historical isnad. The new chain misconception tests the existing statement that naming a chain does not establish reliability. Distractors in legacy quizzes retain their original authored context.

Source-grounded does not mean specialist- or scholar-reviewed. No source was promoted to a higher trust status. No new Islamic claim was generated merely to fill an activity. Map, source-match, diagram and relationship assignment renderers do not ship invented curriculum payloads.

## Deliberate limits

The live pilot exercises matching, categorisation, best summary, misconception, ordering/isnad, comparison, reveal, short synthesis, and Deeper sequence reconstruction. Other schema families have functional shared renderers and evaluator tests but no new historical/geographical curriculum payload. Pilot coverage is representative rather than a claim that every proposed activity has a reviewed lesson.

This is not Stage 2 adaptive review intelligence, a curriculum expansion, semantic Tutor activation, asset integration, or a visual redesign. Cross-platform exports are not Android runtime or physical-device validation.
