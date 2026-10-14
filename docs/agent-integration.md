# Qalma agent integration and Learn/Recall — 14 October 2026

## Release status

This is a **design-review preview with gated live AI**, not a completed live-agent release. No production database, AI or payment credentials were added. No production database migration was run.

The browser Ask flow now calls `/api/ask` → central Qalma router → Ask Agent. It no longer starts a browser retrieval model. Without approved live configuration, the server returns explicitly labelled source-linked evidence. The current catalogue is still limited; this is not an unrestricted general Islamic answer service.

Recall calls Tutor Agent. In this preview it injects the real local semantic NLI evaluator; when authenticated live rollout is approved it uses `/api/tutor`. The first browser use downloads a model and can take up to two minutes. Failure produces honest self-review, never a fabricated grade.

## Product changes

- Ask: direct answer, key points, source cards, relevant disagreements, related readings; full answers save privately into Library. Add to learning uses linked reading exercises or a cited glossary concept. Follow-up opens the question field; it is a new question, not a conversational memory system.
- Learn: ready-to-review task, continue reading, small daily guidance, real counts of readings started/completed, recall items, reviews, highlights and topics. No invented reading percentage, XP or retention score. Progress remains local to the browser; cloud learning sync is not implemented.
- Recall: friendly feedback, short concept-based stronger answer, retry and continue; exact 1/3/7/14-day intervals. Remember selects the source section's authored concept question and context, scheduling tomorrow, with an optional immediate attempt. Explain uses the source-bound Tutor reading layer; it is not live generated explanation.
- Readings: quieter section hierarchy and varied section treatment; compact glossary dialogs with Learn more, Save and Remember. Existing locked brand artwork is unchanged.
- Al-Andalus: replaced a methodology-led explanation with concrete discussion of Toledo, translators, Ibn Rushd's medicine and jurisprudence, Maimonides' displacement and reception. Libraries, copying workshops, courts and broader chronology still need additional specialist coverage.
- Today: enriched the curated astrolabe entry using the Met's record; natural image proportions, expansion links, institution and rights. Daily selection remains a fixed editorial rotation, not a live daily research service.

## Models and evaluation

- Production model IDs used: **none**. No server provider key/model is configured in Vercel Preview. The supported providers remain OpenAI, Anthropic and mock evidence mode.
- Real local Tutor model: `Xenova/nli-deberta-v3-xsmall`, quantized. Paraphrase, partial answer, contradiction, unrelated answer and copied source all passed `npm run agents:semantic-eval`. Real local semantic retrieval also passed its wudu paraphrase check.
- Browser QA: a paraphrased qadar answer was correctly recognised in part, with the missing qualification shown. Remember created a grounded question; completing it changed Learn's review count and next review date. Ask saving was verified in Library. Desktop and 390px mobile layouts were inspected.
- Ask live score: **not measured**. `npm run agents:release-eval` correctly refuses to score mock output. There are 50 cases, including the previous 17, plus beginner, theology, fiqh, spirituality, history, contemporary and comparison cases. The script captures real responses for human usefulness/grounding/perspective review. No automated citation check is presented as a 45/50 quality score.
- Article audit: `docs/article-release-audit.json` covers 20 priority readings structurally. **17** have substantial full editions and pass source/context/question checks; women’s scholarship, financial ethics and translation comparison still need full editions. Specialist title coverage and all-20 visual approval remain pending.

## Editorial persistence and corpus

`supabase/migrations/202610140001_agent_integration.sql` prepares a hosted queue with discovered → needs_review → approved → indexed → published states, rejection and return-to-review, optimistic revisions, editor-only RLS, human attribution and an append-only audit log. Database tests execute the migration in PostgreSQL/PGlite. It has **not been applied to a hosted database**.

`/admin/sources` supports source discovery, Research Agent article drafts, glossary draft notes, approve/reject with review note, edit tags and open original. It requires an authenticated moderator/admin through RLS. Approval does not publish. Indexing and publication are deliberately not automated; promoting approved queue items into the public content corpus remains a separate editorial implementation step.

Current bundled counts: **117 reference sources**, **118 agent catalogue sources** (includes the additional Quran 2:196 metadata reference), **43 briefs**, **17 full reading editions**, **67 glossary entries**. These are metadata-checked/source-linked preview materials, not a claim of specialist approval. The 250-entry glossary target is not met. No unverified definitions were bulk-published.

`docs/research-draft-example.json` demonstrates Al-Andalus article packet conversion and a glossary draft from local evidence. Empty research sections and unverified language fields remain explicit. This is not a live-model article example or a published article.

OpenAlex, Crossref and DOAJ discovery adapters remain available behind the ingestion flag. Existing local candidates are not misrepresented as hosted records. For future university/public-domain/institutional/scripture connectors, the injection boundary is `ingestionAgent(query, queue, discover)`: normalize metadata, verify fixed provider hosts and reuse rights, classify without inferring school, then run Source Review and persist. Scripture/full-text connectors additionally need licensed exact-text/version verification before extending the current editorial-only chunk type. Those additional connectors are not implemented.

## Cost, privacy and API boundaries

- Public routes accept same-origin bounded JSON only (12KB); narrow schemas; no client API keys; no raw internal Ask tool trace. The original bearer-token `/api/agents` endpoint remains disabled without its separate token.
- Paid requests require both task feature flag and release approval, a signed-in user, and a successful atomic database reservation. Missing quota infrastructure fails closed.
- Quotas: 4/minute/user, 30/day/user, 500/day across the deployment. Anonymous evidence requests have a bounded per-instance limiter and four concurrent jobs. This local limiter is not a distributed bot defence; add a platform firewall policy before large public traffic.
- In-flight deduplication is user-scoped for live calls. Only four fixed common questions share the short-lived local evidence cache; private arbitrary questions are not retained there.
- Human-reviewed answers can be served from `trusted_agent_answers`, keyed by normalised question/filters, matching catalogue revision and expiry. Claims are validated and source URLs resolved from the catalogue. This cache is empty/unavailable until the hosted database and editorial seeding exist. No model response is automatically promoted into it.
- Simple/complex model tiers use explicit environment IDs. A configured alternate provider may be tried once, only before any provider-specific conversation continuation exists. Afterwards failures fall back to source evidence. No unbounded retry.
- Provider HTTP timeout 20 seconds, agent deadline 50 seconds, bounded context/output/tool rounds. Public wrapper allows at most five completions and stops after observed usage reaches 30,000 tokens; a final call can exceed this threshold. Research uses its existing per-stage budgets. These are usage bounds, not a guaranteed dollar spending cap.
- Logs contain task, provider, tier, duration, token counts and optional generation-cost estimate; no question, answer, note, identity or credential. Rates must be set for the selected models; unknown rates and fallback usage are logged as unknown cost, not zero. Embedding costs are not included. Provider-side project spending limits are still required.
- Ask history, notes and learning remain private browser storage. Relevant questions/passages/answers go to a configured provider only when live use is enabled. No background upload of the browser archive occurs.

## Activation steps and remaining blockers

1. In Vercel → qalma → Settings → Environment Variables, select **Preview** only. Configure a dedicated preview Supabase URL and publishable key, plus the correct public site URL. Do not use a production database or service-role key.
2. Apply the reviewed migrations in order to that dedicated database. Assign editor roles through a trusted admin process; never through signup metadata. Verify hosted RLS before enabling discovery. Hosted end-to-end queue verification remains outstanding.
3. Configure `AI_PROVIDER` and that provider's server-only API key plus explicit model ID. Optional fast/complex IDs, fallback provider and embedding model are documented in `.env.example`. Keep both release approval flags false.
4. Run the 50-case live evaluation in a secure local environment with `QALMA_EVAL_APPROVED=true`; manually review at least 45 useful, grounded, perspective-correct answers. Then approve Ask independently of Tutor. Re-run the five Tutor cases with the configured cloud model before its release.
5. Complete specialist article review, the remaining full editions, verified glossary expansion and the reviewed indexing/publication path. Cloud learning sync and broader licensed text connectors remain separate unfinished work.

No further product redesign is required to inspect this preview. Credentials and release/content gates are required to call it a live-agent release.

## Local commands

```sh
npm ci
npm run lint
npm run typecheck
npm test
npm run build
npm run dev
```

The app runs at `http://localhost:3000`. No `.env.local` is needed for evidence-preview mode. Use `.env.example` as documentation; never commit real env files. Preview deployment uses Next.js, `npm ci`, `npm run build`, and Vercel's preview target.

Known dependency issue carried from the foundation: the development lint dependency tree has the previously reported `braces` advisory. No runtime dependency or credential was added in this iteration; do not apply the suggested unrelated major downgrade blindly.

## Verification completed

`npm ci`, `npm run lint`, `npm run typecheck`, `npm test` (205 tests / 14 files), and `npm run build` passed. Turbopack initially cached a sandbox port-binding failure; moving generated `.next` output aside and rerunning with the required permission produced a clean build. `git diff --check` and a tracked/pending-file key-pattern scan passed. `.env.example` is the only tracked env file. Live-model evaluation was attempted and correctly blocked because credentials are absent.

The browser tests additionally verified that a completed Recall attempt increments Learn's actual review count and schedules a future review. No fabricated learning percentage or successful cloud sync is shown.
