# Adaptive learning foundation — 18 October 2026

Adults 18+ daily-learning beta. No new chat framework, demographic personas, payments, or cloud profile sync.

- Profile/state version 2 accepts version 1 through schema migration: foundation, adult, gradual terminology and no active lesson are explicit defaults, never demographic inferences. The AsyncStorage key remains unchanged. Unreadable data is not overwritten; writes validate and persist before publishing.
- Four pilot lessons across Hadith and Fiqh change teaching depth, examples, recall and comparisons while preserving lesson/concept/source identities. Other lessons use a shared representation. Deeper variants import existing reading-edition context instead of copying prose.
- Source records live only in `packages/learning/sources.json`, imported by the web corpus. Glossary already had one shared owner. Reading editions moved intact into the shared package; web reading and retrieval import them. Short lesson prose remains a pedagogical adaptation. Legacy briefs remain separate summaries in seed.json; review them together when claims change. Hosted imported content has its own editorial lifecycle, not automatic mobile publication.
- Both mobile and legacy web Recall use `scheduling.ts`. FSRS was preferred, but sandbox and authorised registry downloads failed. No FSRS dependency is claimed. The explicit `sm2-v1` adapter uses a conservative SM-2-based schedule: bounded ease, Again=1/Hard=3/Good=4/Easy=5 quality mapping, first success=1 day, second=6, then interval growth. Failed recall restarts repetitions. Legacy due dates remain until next review; intervals >1 seed one repetition. This is approximate migration, not recovered memory parameters. UTC elapsed 24-hour intervals avoid DST arithmetic errors; learning-day IDs remain UTC.
- Resume stores block ID and depth/terminology representation. Navigation waits for persistence. Unfinished answers/reflections deliberately restart without persisted free text. Completion clears active position and is idempotent. Today prioritises unfinished work; discovery prioritises weak concepts, saved lessons, then current Journey.
- Give requires published response mode, published state, current official verification and an editorial review note. Demo/offline/pending/stale appeals cannot donate or share a donation link.
- Strict vendor-free analytics contract covers requested events; consent is required and no transport is installed. Unknown properties, profiles and answer text are rejected.

See [Tutor integration](./mobile-tutor-integration.md). AI never sets truth, mastery or progression.

## Risks

Content and evaluation labels await specialist review. Native authentication/token lifecycle is not provisioned; anonymous sessions safely self-review. The shared source/reading bundle grew; a generated canonical subset can later reduce size without restoring hand-copied registries. Signed-device/accessibility testing remains necessary. No database migration or production flag changes were performed. Validation results are appended after execution.

## Validation performed

- Root lint and typecheck passed. Full suite: 285 tests across 18 files passed before the final repeat.
- Mobile typecheck passed. Expo Doctor: 20/20 checks passed.
- Expo export succeeded for iOS, Android and web.
- Next production build with `npm run build -- --webpack` passed. Default Turbopack build was attempted twice (including elevated execution) and remained blocked by a local worker port permission error. No build configuration was changed to hide that limitation.
- Browser smoke checks on localhost: existing profile loaded through migration; lesson block 2 survived leave/return and reload; Today offered “Continue where you left off”; demo Give had no donation/share CTA.
- No live model evaluation, signed-device test, production environment change or database migration was performed.

Final repeat: lint, root/mobile typecheck and all 285 tests passed. One concurrent-build run exceeded the embedded database's 10-second setup timeout; rerunning the full suite with `npm test -- --maxWorkers=2` passed all 18 suites. Final Webpack production build and three-platform Expo export also passed. The export is under `/private/tmp/qalma-adaptive-final` and is not committed.
