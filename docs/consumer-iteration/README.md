# Consumer ritual and trust pass — 19 October 2026

## Evidence and baseline

Audited HEAD: `cff975107505b42af13e9b1ec9e718f855201562`, branch `codex/mobile-product-foundation`.
Both complete Markdown competitor reports were read from `/Users/elinajat/qalma/docs/` before changes. They inform product choices, not the current-state audit. Fabulous evidence supports finite routines, visible distance, completion pacing and utility/immersive contrast. Its long onboarding and pressure mechanics were rejected. Jibreel's captured onboarding/paywall and public positioning support trust and free-value opportunities; its uncaptured in-app flows are not evidence of absent features.

Already present at HEAD: persisted lesson/block/depth resume, four adaptive lesson pilots, behaviour-based discovery, computed progress, shared glossary/source records, canonical Tutor adapter and semantic-release gates, deterministic review scheduling, safe Give publication gates. Onboarding had four questions, not eight. None of these foundations was rebuilt.

## Changes

- Today derives one lesson plus at most two due concepts from local learning history. Completed days stop suggesting mandatory new lessons. Due times use the current instant; day membership uses the device's local calendar. Reviews above the daily limit remain accessible in Library.
- Resumed lesson identity determines visible Journey context. Journey map uses numbered/current/completed nodes and visible future stages.
- Ivory utility screens alternate with emerald lesson openings, Journey headers and completion moments. No new artwork or logo changes. Secondary lesson controls are grouped.
- Foundation keeps pedagogical comparison/chain blocks and removes separate terminology screens. Term preferences enable in-place definitions without adding screens. Deeper content retains existing editorial/source context.
- Sources & context shows real authors, institutions, categories, perspectives and provenance, with original links. Metadata checks are explicitly distinguished from lesson review. Draft review status and null reviewer are intentional.
- Relevant Fiqh/madhhab lessons expose existing disagreement context. No unsupported school-by-school position table is invented; absence of that comparison is explicit.
- Authored contextual help works offline: alternate explanation, example, deeper notes, relevance where available; otherwise abstention. It is labelled authored, not live AI. Existing semantic recall remains feature-gated and does not change progression.
- Three-choice onboarding and Saved/Learned/Review Library. No demographic inference, payment gate, new corpus, community, open Ask or backend overhaul.
- Completion acknowledges learning, shows actual concepts/Journey progress, next review and the daily finish cue. Optional reminder preferences are stored locally only after the first lesson; UI explicitly states notifications are not scheduled.
- Immersive surfaces use a short non-blocking opacity transition and respect the initial reduced-motion setting. Sheets use no motion. No haptics added without physical-device validation.
- Opt-in host analytics hooks for source/disagreement opens, first completion, resume, abandonment and review. Strict event-only schema; no answers, profiles or identifiers. No collector configured, so no analytics is transmitted. Collector failures cannot block learning.

## Verification

289 tests passed, including new deterministic daily-plan/Journey/trust coverage; existing Tutor fallback, injection and evidence tests retained. Web/mobile typechecks and Next webpack production build passed. Expo iOS/Android/web export passed. Final verification on 20 October: lint, both typechecks, 289 tests, Next webpack build and iOS/Android/web exports passed. Expo Doctor passed 20/20 after updating Expo to 58.0.16 and Router to 58.0.24. npm installation reported 26 dependency advisories (7 moderate, 19 high); these need separate triage before beta, rather than an unreviewed force-upgrade.

Rendered at 390 × 844 through the Expo web preview: three-question onboarding, lesson opening/explanation/example, glossary sheet, comparison and transmission chain, source sheet, authored help, comprehension check, recall, completion, Today done state, Journey, Library and Give. The disagreement sheet was also visually checked on 20 October. Screenshots `today.png`, `journey.png` and `disagreement.png` capture representative states. This is browser rendering, not a claim of physical iOS/Android or VoiceOver testing.

## Remaining beta work / honest limitations

1. Specialist review of lessons, claims, source passages and disagreement coverage; no lesson is advertised as scholar-reviewed.
2. Physical iOS/Android accessibility, keyboard, safe-area, animation and persistence testing; native exports are not device QA.
3. Live semantic Tutor release approval, native authentication and spend controls. Current offline help is authored and has deliberately limited coverage.
4. Real consent/collector integration for D1/D7 evaluation and OS reminder scheduling. Preferences/hooks are foundations, not active services.
5. Editorial expansion of the four adaptive pilots, source locations/editions and documented comparative positions. Give remains preview-only until existing publication checks pass.

Legacy sessions pointing to a removed standalone terminology block safely reopen the lesson at its first block; completed lessons and schedules remain intact. Exact resume remains unchanged for retained block IDs. Sensitive learning state stays device-local. No production credentials, deployment flags, payments or database state changed.
