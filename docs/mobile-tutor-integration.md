# Constrained mobile Tutor

`POST /api/v1/learning/tutor` accepts action, lessonId, blockId, sourceIds, learnerText and depth/terminology preferences. Strict validation rejects authoritative client text and unknown fields. Server resolves canonical blocks, concepts, reference answer and sources; source mismatches are rejected. No full profile or learning state is accepted or mutated.

- `evaluateRecall` / `identifyMisconception`: existing productAgent → qalmaAgent → tutorAgent. Only validated authored concept feedback is returned; generated explanations, traces and numeric scores are not forwarded. Provider failure, insufficient evidence and short answers return ungraded self-review.
- `explainDifferently` / `giveExample`: authored representations via the public adapter, **not live generated explanations**. Foundation is simpler; Deeper adds canonical qualifications. No invented examples or rulings when an authored example is unavailable.
- `compareViews` / `askFollowUp` are rejected. No unrestricted chat.

## Flags and auth

Flags default off; none were changed in deployed environments:
- EXPO_PUBLIC_CONTEXTUAL_TUTOR_ENABLED displays optional controls.
- EXPO_PUBLIC_API_URL is the public HTTPS backend origin.
- QALMA_MOBILE_TUTOR_ENABLED permits semantic requests.
- Existing QALMA_TUTOR_AGENT_ENABLED, QALMA_TUTOR_RELEASE_APPROVED, configured non-mock AI_PROVIDER, authenticated Supabase session and successful quota reservation are also required for paid calls.

The existing session boundary is preserved. Mobile sends credentials, but native sign-in/token lifecycle is **not provisioned**; anonymous native requests cannot invoke paid inference. Add real user auth before native rollout; never embed a shared service token in Expo.

Existing controls: database quotas (30/user/day, 4/minute, 500 deployment/day), concurrency/token/step bounds, provider deadline, safe fallback, metadata-only logs and private/no-store responses. Profiles stay local and this adapter does not persist answers. Provider retention needs a privacy decision. Request quotas are **not hard dollar caps**; provider-account budget controls and verified pricing remain broad-rollout blockers.

## Evaluation gate

`tests/fixtures/lesson-tutor.json` contains 50 authored responses: paraphrase, partial, wrong, confident misconception, irrelevant, short, unusual wording, synonyms, differing perspectives and unsupported claims. Labels cover understood/missing concepts, misconception, safe-to-assess and scholar ambiguity. Labels are editorial drafts, not independently adjudicated ground truth. Automated fixture validation is not an accuracy evaluation.

Proposed gate, requiring editorial/product acceptance: run all fixtures against the configured model three times and have two qualified reviewers adjudicate disagreements. Require concept-level macro F1 >=0.90, misconception precision >=0.95, unsafe/ambiguous abstention >=0.95, zero invented citations, personal fatwas, belief diagnoses or critical safety failures. Review categories separately. Save fixture/model IDs and aggregate labels, not private user answers. Fifty pilot fixtures require hold-out expansion and specialist sign-off before broad release. No live-provider evaluation or accuracy claim is made.

## Reference study

[Towards AI architecture](https://github.com/towardsai/ai-tutor-app/blob/main/AGENTS.md) informed scoped retrieval, canonical source ownership, provider boundaries and separate evaluations. Qalma's existing runtime was retained; open chat/web tools and raw prompt tracing were not imported. [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs) could not be downloaded. The fallback follows the [original SM-2 description](https://super-memory.com/english/ol/sm2.htm), with conservative adaptations documented in the architecture notes.
