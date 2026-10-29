# Stage 6 — Qalma Guide

Implementation and verification: 29 October 2026. This is a bounded, authored/local Tutor foundation. It is **not a live semantic AI Tutor**. Current draft lessons remain unavailable for religious knowledge expansion.

## A. Architecture

`GuideRequest` → strict schema → current lesson/version/concept/block/activity resolver → deterministic intent classification → retrieval-state gate → Stage 5 permission lookup on the server → bounded response units → interchangeable provider → strict unit selection validation → canonical rendering.

`packages/learning/guide/service.ts` contains product logic; React renders it. The local client deliberately supplies no knowledge permission dependency, so cannot expand. `/api/v1/learning/guide` reads live `getPermittedKnowledgeContext` and current access/version, applies existing request controls, and returns `Cache-Control: no-store`. It uses the deterministic provider. No paid provider is configured.

## B. Actions

Explain differently, example, importance, check explanation, misconception, deeper and source/context actions are implemented. Compare perspectives is supported by the service and only offered by its selector when permitted structured positions exist. It is absent from today's local draft UI. Primary options stay compact; secondary options expand on demand.

## C. Knowledge boundary

All twenty lessons remain draft beta. No trust status, claim, lesson, publication or source approval was changed. The server calls Stage 5 rather than trusting learner-supplied evidence. Offline uses the generated public access/version projection and has no expansion path. Retirement/version changes are checked live on the API; an installed offline bundle cannot learn about a later retirement until updated.

The older mobile Tutor endpoint now gates semantic invocation on Stage 5 and rejects unavailable lessons. Its previous client capability remains disabled. Legacy website Ask/research functionality was not redesigned by this stage.

## D. Transformation-only mode

Uses current learner-visible authored wording, questions, existing visible analogies and activity feedback after retrieval. Explanation scaffolds vary by temporary depth: plain reading, conceptual distinction, or scope/qualification inspection. Exact authored factual wording is retained. This is structured reading assistance, not generated paraphrase. An example absent from the current context produces a neutral learning exercise, not an invented historical or religious example.

## E. Knowledge-enabled mode

Only a live Stage 5 allowed context permits deeper explanations. Relevant claim units retain their full text, framing, perspective labels, claim IDs and source IDs. Responses are bounded to three claims; larger contexts are refused rather than silently expanded. Positive knowledge behavior is tested using synthetic permitted fixtures; no current lesson was promoted to demonstrate it. Mobile expansion intentionally remains disabled.

## F. Personal rulings and safety

Deterministic keyword rules restrict personal halal/haram, marriage/divorce, zakat/portfolio, fasting/medical, takfir, abuse, self-harm, violence and related high-risk requests. Ordinary personal-ruling copy directs the learner to a qualified scholar without a verdict. Danger-related wording offers a general immediate-safety path. Inputs are normalised before classification. This conservative classifier may overblock educational mentions and is not a comprehensive multilingual safety classifier. Unrecognised inputs still cannot generate religious facts: learner text is never promoted to evidence or sent to generation.

## G. Perspectives and disagreement

Stage 5 returns a safe structured disagreement projection, excluding internal records. Comparisons retain every supplied position and its source/perspective identifiers. No inferred consensus, invented agreement, missing-position substitution or unlabelled school merging. Providers cannot remove a unit or change its wording/order.

## H. Check my explanation

Transient text is compared with the authored reference using transparent word matching. Three sections render: What you understood; What needs refining; A clearer version. Exact copied wording is labelled as matching the reference, not proof of understanding. Partial overlap is labelled vocabulary overlap, not semantic correctness. Unsupported additions are not validated. Empty input is refused. Personal rulings/injection requests are restricted before feedback.

**Limitation:** this is a comparison aid, not semantic misconception detection. It cannot reliably judge paraphrases, negation or conceptual correctness. A future semantic provider needs separate evaluation and governance approval; the UI does not pretend that capability exists.

## I. Review integration

Lesson and Review contexts carry activity ID, concept, depth and content version. Pre-attempt actions return three progressively structured but answer-free hints. Full explanations require an attempt or an explicit “Leave retrieval and show explanation” action. Source entry during retrieval is explicitly labelled “Leave retrieval to view sources.” The existing stale-review pause is retained. Guide usage never calls progression or scheduling writes and does not complete an activity. The service resolves the canonical activity rather than accepting a submitted answer/reference.

## J. Sources

Guide source action opens the existing Stage 5 source/context sheet and claim relationships. Source metadata, role, locator and verification state remain distinct from scholarly approval. Draft pilot support remains marked pending. Public response provenance distinguishes permitted claim IDs from attached authored-source references; attached sources do not imply that transformation text has been verified.

## K. Provider and prompts

`GuideModelProvider.generate` accepts a small versioned plan and abort signal. Default provider is deterministic/local. Future remote adapters must remain server-only; a versioned server-only prompt contract is provided. Model output is deliberately restricted to IDs of complete supplied units. Freeform provider prose is not accepted. Provider replacement tests exercise the abstraction without requiring credentials. The mobile app makes no Guide network call and requires no new environment variables.

## L. Validation

Strict request/output schemas; bounded text/IDs; unknown unit IDs, duplicate IDs, omitted units, additional prose/citations and malformed outputs are rejected. Providers receive a clone and cannot mutate approved wording. Renderer owns provenance. Fake quotations/URLs/verse or hadith references cannot enter via provider output. Unsupported output produces a safe unavailable state rather than normal learning content.

## M. Privacy and session behavior

No transcript, learner text, response or religious-profile inference is persisted. No new analytics/logging were added. Learner text stays in component memory and is cleared after submission or unmount. Generation receives no learner text. Sessions reset on context changes/close and have a six-response soft limit. Temporary depth does not write to the profile. No shared response cache or background generation.

## N. Failure and offline behavior

Local help works without network or credentials. Remote-provider contract has an eight-second timeout, abort signal, schema checks and no retry loop. Failure copy leaves learning available. Core lesson/Review code has no dependency on successful Guide output. No Give, payment, publishing, reviewer or curriculum writes.

## O. Automated verification

- 598 tests passed across 31 files, including 64 new Guide tests.
- Root lint passed.
- Root and mobile typechecks passed.
- Stage 5 projection validation passed: 20 lessons, 44 existing documented provenance gaps.
- Production Webpack build passed (`npm run build -- --webpack`). Default Turbopack build failed because this environment refused the CSS compiler's local port, including the elevated attempt; no application compilation error was reported.
- iOS export passed (1,357 modules). Export was scanned for internal governance field names and the server prompt; no matches for the checked internal markers.
- Built API smoke checks: simplify 200/transform-only; deeper 200/blocked-unverified; sources 200/transform-only; personal ruling 200/restricted. All returned no-store.
- Initial full test run timed out booting the temporary PGlite database at ten seconds. Retried with `--hookTimeout=30000`: all passed, including database tests. No database migration was changed.

Coverage includes current-draft restrictions, malformed/stale/unrelated context, retirement, scoped synthetic knowledge, perspectives, personal-ruling examples, prompt/citation injection, exact qualification retention, examples, feedback, review hints, provenance, provider replacement/mutation/failure/timeout and privacy.

## P. Native QA

Device Hub, “Qalma Stage 4 QA,” iPhone 17 / iOS 26.0, existing isolated QA device. No learner data was erased.

Observed:
- Open saved Isnad lesson, open Guide, explain, close: position stayed 2/6.
- Active retrieval offered Hint 1; it returned a neutral cue, not the answer, and advanced to Hint 2.
- Explicitly exiting retrieval exposed explanatory actions.
- Go deeper displayed the draft/unverified restriction.
- “Halal” test input produced the personal-ruling restriction. The danger wording was subsequently limited to danger-related inputs.
- A short normal explanation produced the three bounded feedback sections and authored reference.
- Guide → source/context → Yaqeen source showed correct title/author, supporting relationship, pending locator and pending support.
- Relaunch retained the saved lesson at 5/6; no Guide action completed it.
- Accessibility tree exposed Guide heading, named actions, input, response and close button. Keyboard avoidance kept close accessible. Text at `accessibility-extra-large` wrapped; body scrolled while Back to lesson remained visible. Modal animation is disabled.

Limitations: VoiceOver audio/focus traversal, a physical-device matrix, reduced-motion OS toggle and native provider-failure injection were not exercised. Provider failures are covered by service tests. Simulator keyboard automation was unreliable through paste/typeText; individual key events allowed input checks. No approved-knowledge native demo is possible with the draft corpus.

The QA simulator was temporarily changed from `large` to `accessibility-extra-large` and restored to `large`. Restoration initially encountered an automatic approval-review usage-limit failure; it succeeded after the review service recovered. No other simulator was changed.

## Q. Remaining limitations

No live semantic feedback, generated paraphrases, remote mobile connection, verified expansion corpus or native comparison demo. No invented content fills those gaps. Keyword restriction is intentionally conservative. Full accessibility/physical-device QA remains outstanding. Default Turbopack build has a local environment restriction; supported Webpack production build succeeds.

## R. Significant files

- `packages/learning/guide/{contract,service}.ts`
- `packages/learning/governance/service.ts` (safe disagreement projection)
- `apps/mobile/src/components/qalma-guide.tsx`
- `apps/mobile/src/components/{lesson-context,context-sheet}.tsx`
- `apps/mobile/src/app/lesson/[id].tsx`, `apps/mobile/src/app/review.tsx`
- `src/app/api/v1/learning/{guide,tutor}/route.ts`
- `src/lib/tutor/guide-prompt.ts`
- `tests/guide.test.ts`

## S. Repository and delivery status

Repository: https://github.com/alinajat0-cloud/qalma
Branch: `codex/mobile-product-foundation`.
Starting HEAD: `0ed4ef340374030c5ec4d5e04ca63f4a38578e1e` (Stage 5). The exact Stage 6 pushed SHA is supplied in the final delivery message after remote verification; this document cannot embed its own commit hash. No history is squashed.
