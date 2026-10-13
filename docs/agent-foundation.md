# Qalma agent foundation

This iteration adds a server-side intelligence layer and internal evaluation commands. Existing Ask, Learn, Recall, Explore, article pages, navigation and branding are unchanged. All four deployment feature flags default to false. This is a foundation ready for controlled integration testing, **not a claim that the live LLM system has been production-certified**: no paid provider credentials were available or configured.

## Architecture and files

- `src/lib/ai/agent-types.ts`: portable tool-call, continuation and usage contracts.
- `agent-provider.ts`, `openai.ts`, `anthropic.ts`, `agent-mock.ts`, `http.ts`: server-only provider selection, Responses and Messages adapters, bounded HTTP and explicit mock mode. The old `getAIProvider` contract remains compatible; new code uses `getAgentProvider`.
- `src/lib/agents/qalma-agent.ts`: routes explicit Ask/Research/Tutor/Ingestion requests; auto mode recognises a research request. Ingestion invokes Source Review.
- `ask-agent.ts`: normalise → concepts/aliases → hybrid retrieval → perspective-aware evidence → synthesis → citation checks → second semantic grounding review → deeper readings. No matching article is required: glossary and independent knowledge notes can ground an answer.
- `research-agent.ts`: structured overview, historical facts, scholars, chronology, disagreements, primary references, academic references, terminology and further research tasks. Missing evidence leaves fields empty.
- `tutor-agent.ts`: semantic NLI or provider-based concept assessment, understood/missed/misconception/uncertainty feedback, stronger answer and review suggestion. No keyword-overlap grading and no automatic learning-state writes.
- `ingestion-agent.ts`, `source-review-agent.ts`, `file-review-queue.ts`: live metadata discovery, provisional classification, topic mapping, DOI/URL/title-author deduplication, rights/provenance checks and durable local review records. Repeated runs check existing queue records. No publish tool exists.
- `runtime.ts`, `grounding.ts`, `policy.ts`, `schemas.ts`: bounded orchestration, validation and reusable policy.
- `tools/index.ts`, `tools/citations.ts`: source, Qur’an, hadith, tafsir, scholarship, glossary, topic graph, caller-provided learning context and citation resolution. Scripture tools return catalogued references and original Qalma explanations, **not licensed external scripture text**.
- `src/lib/knowledge/`: source adaptation, normalisation, chunking, keyword/alias/semantic ranking, perspective filters, embeddings, provenance, licensing and deduplication.
- `src/app/api/agents/route.ts`, `src/lib/agents/api.ts`: closed-by-default internal JSON endpoint.
- `scripts/agent-demo.ts`, `scripts/agent-semantic-eval.ts`: runnable internal interfaces; no new public UI.
- `tests/agents.test.ts`, `tests/agent-providers.test.ts`: behaviour, transport, budget, citation, feature-gate and endpoint tests.

## Provider behaviour

**OpenAI:** Responses API with function calls, call IDs and reasoning continuation retained; `store:false`. **Anthropic:** Messages API with `tool_use` and `tool_result` translation. Model IDs must be explicitly configured. Both emit the same validated result contract, and neither vendor appears in domain-agent logic.

**Mock:** deterministic extraction from real local editorial evidence. It is labelled `local-evidence`, never presented as LLM synthesis. Tutor mock mode produces an ungraded self-review unless a real semantic evaluator is supplied. A provider timeout or invalid answer falls back to the original retrieved evidence. Uncovered questions return insufficient evidence.

Provider transport was tested with fixture HTTP responses. **Live OpenAI/Anthropic generation and billing behaviour were not tested**, because no keys were supplied. Do not confuse the mock acceptance cases with an evaluation of a paid LLM.

## Retrieval and source coverage

Categories: PRIMARY (Qur’an/Hadith), TRADITIONAL, ACADEMIC, CONTEMPORARY and PUBLIC_DISCUSSION. Public discussion never grounds religious claims. Relevance is required before authority adds a ranking boost; historical questions prefer relevant academic evidence. Search indexes full original editorial passages as well as terminology and aliases, not just titles.

The source model supports author, publication, year, language, school, tradition, discipline, topics, authority level, licence and licence URL, open access, full-text availability, DOI, ISBN, URL, verification date/status and provenance. Unknown fields remain null or empty. Imported metadata is unverified, regardless of its provider or citation count. Metadata verification does not establish specialist approval.

Supported filter vocabulary: Sunni, Twelver Shia, Ibadi; Hanafi, Maliki, Shafi‘i, Hanbali; Ash‘ari, Maturidi, Athari, Mu‘tazili; Sufi / tasawwuf. Academic historical and contemporary/research/community perspectives remain explicit source labels/categories. Tags affect retrieval and the model context. **Vocabulary support does not mean equivalent corpus coverage.** Strict filters exclude untagged and mixed-perspective commentary; Qur’an references remain shared primary evidence. No school is guessed from an author's name.

Semantic retrieval accepts a vendor-neutral embedding interface. OpenAI embeddings are optional, with an in-process cache of only the public corpus (not user questions). A real local MiniLM model is used by the integration evaluation command. Server mode defaults to clearly labelled lexical/alias search without embedding configuration. A durable vector index remains a scaling task.

## Evaluations

The seventeen acceptance questions are covered by deterministic relevance, evidence presence, source-category, attribution and usefulness checks:

Hajj; Umrah; Hajj vs Umrah; wudu; qadar; bid‘ah; four madhhabs; Sufism; hadith; sahih; hadith vs Sunnah; Sunni/Shia differences; taqwa; al-Ghazali; Al-Andalus; women's inheritance; Islam and science.

Additional tests cover the female-rights regression, unavailable perspectives, unknown questions, invented citations/references/URLs, malformed outputs, unsupported synthesis with a real citation, tool allowlisting, bounded loops, token usage, secret-safe errors, provider request formats, disabled flags, authentication, oversized requests and queue deduplication.

Actual quantised `Xenova/nli-deberta-v3-xsmall` inference passed:

1. A paraphrase explaining learning through both listening and manuscripts → understood.
2. A claim that oral teaching stopped once writing existed → possible misconception.
3. An unrelated answer about mountains → revisit/uncertain, not falsely understood.

Actual `Xenova/all-MiniLM-L6-v2` hybrid search retrieved **wudu first** for “How do people cleanse themselves before worship?” A first run exposed a broad-word ranking problem; generic words were removed and semantic weighting corrected before delivery.

These are focused smoke evaluations. They do not establish broad religious accuracy, multilingual quality, perfect hallucination prevention or pedagogical validity. All current Qalma explanatory chunks remain pending specialist review.

## Research example

Command: `npm run agents:demo -- research 'How did ideas travel through Al-Andalus?'`

The credential-free packet retrieves source-linked discussion of translation, scholarly reception and Ibn Rushd, with academic references including the Stanford Encyclopedia entries on Arabic/Islamic philosophy's influence in the Latin West and Ibn Rushd. It identifies further research needs. Chronology and other unsupported lists remain empty in local mode. A configured live provider can synthesise the full schema only from retrieved evidence and must pass both citation and semantic grounding checks.

See `docs/agent-examples.json` for captured local-mode output. This is not a fabricated live-LLM result.

## Ingestion example

Live OpenAlex, Crossref and DOAJ discovery succeeded for “Islamic intellectual history Al-Andalus”, producing **22 pending-review candidates**, saved locally in ignored `.qalma/review/`. Nothing was published or copied into the public corpus.

One candidate was _The Mystics of al-Andalus_, Yousef Casewit, Cambridge University Press, 2017, DOI `10.1017/9781316882252`. The review flags unverified attribution/metadata, missing verification date, unknown reuse permission and unknown school/tradition attribution. A book about mystics is not automatically assigned a Sufi author identity.

The local filesystem queue survives CLI runs. The memory queue is explicitly test-only. Vercel ingestion is not exposed because its filesystem is ephemeral; inject a durable shared queue/database adapter before enabling hosted ingestion. Human editorial review and an explicit publishing workflow remain required. Candidate metadata dates and publication types can be wrong and must be checked.

## Run locally

```sh
npm ci
npm run check
npm run build
npm run dev

# Local evidence / no provider key
npm run agents:demo -- ask 'What is the difference between Hajj and Umrah?'
npm run agents:demo -- research 'How did ideas travel through Al-Andalus?'

# Real local models; first run downloads weights from Hugging Face
npm run agents:demo -- tutor
npm run agents:semantic-eval

# Live scholarly discovery, metadata-only local review queue
npm run agents:demo -- ingestion 'Islamic intellectual history Al-Andalus'
```

The CLI deliberately enables the requested workflows within that process; it does not change deployment flags. It reads `.env.local` if present. No `.env` file or local queue is committed or deployed.

## Optional configuration

- `AI_PROVIDER=mock|openai|anthropic`, default mock.
- OpenAI: `OPENAI_API_KEY`, `OPENAI_MODEL`.
- Anthropic: `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL`.
- Optional semantic retrieval: `OPENAI_EMBEDDING_MODEL` plus `OPENAI_API_KEY`; independent of the generation provider.
- Feature flags: `QALMA_ASK_AGENT_ENABLED`, `QALMA_TUTOR_AGENT_ENABLED`, `QALMA_RESEARCH_AGENT_ENABLED`, `QALMA_INGESTION_AGENT_ENABLED`, all false by default.
- Internal endpoint: `QALMA_AGENT_API_TOKEN`, at least 32 random characters, server-only. Requests require `Authorization: Bearer …`. Missing configuration returns 404. A token does not override disabled workflow flags.

Never prefix secrets with `NEXT_PUBLIC_`, commit them, or paste them into browser code. With a live provider, internal requests send supplied questions/evidence (and tutor answers when selected) to that provider. Existing public browser-only flows remain unchanged. Deployments in this iteration use **none** of these credentials or enablement flags.

## Operational boundaries and next integration

Responses are size-bounded; provider calls have timeouts, strict schemas, limited steps and token budgets. Generated citations resolve only to retrieved records. Extra verse references, generated links and unauthenticated quotations/scripture are rejected. A second semantic check requires a supporting exact excerpt for every generated claim; failure returns local evidence. This reduces unsupported output but is not infallible or an editorial sign-off.

The internal API has constant-time bearer checking, bounded request bodies, no-store responses and a per-instance concurrency limit. It is not intended as a public paid API. Before user-facing activation add user/role authorization, shared rate limits/spend quotas, distributed observability, durable indexing/queues and a calibrated live-provider evaluation set. Do not place the internal bearer token in a client UI.

Real connectors already exercised: OpenAlex/Crossref/DOAJ metadata. Still needed: rights-cleared original Qur’an translations/tafsir/hadith texts, hadith grading provenance at scale, book/thesis/full-text ingestion and editorial review/publish tooling. No production database migration, payment activation or credential change was made.

Integrate **Ask first**, behind its flag with visible provider/privacy status and fallback handling. Next connect Tutor to already-grounded Recall questions, then Research and Ingestion to an authenticated editorial workspace. Preserve the current public flows until live semantic evaluations and editorial review pass.

Dependency audit: runtime (`npm audit --omit=dev`) reports zero vulnerabilities. The full audit reports five high-severity entries in the development ESLint → fast-glob → micromatch → braces chain, rooted in GHSA-vfj7-8cjw-p6xm. The suggested automatic fix downgrades Next's ESLint configuration across major versions; it was not applied. Review an upstream compatible fix before accepting untrusted glob patterns in build tooling.

## Architectural references reviewed

These were studied as patterns, not installed or copied wholesale:

- [anthropics/claude-quickstarts](https://github.com/anthropics/claude-quickstarts): application boundaries and knowledge-base tools. Qalma uses its own TypeScript contracts.
- [wshobson/agents](https://github.com/wshobson/agents): canonical contracts with vendor-specific adapters and mechanical quality gates.
- [msitarzewski/agency-agents](https://github.com/msitarzewski/agency-agents): distinct specialist responsibilities and deliverables; no personality bundles imported.
- [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills): explicit build, verification and review gates; deterministic tests are separated from actual-model checks.
- [anthropics/knowledge-work-plugins](https://github.com/anthropics/knowledge-work-plugins): research and administrative workflows; Qalma's ingestion stops at human review.

Provider implementations follow the official [OpenAI function-calling documentation](https://developers.openai.com/api/docs/guides/function-calling) and [Anthropic tool documentation](https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools). No repository was installed as a runtime dependency and no new model was trained.

## Final verification — 14 October 2026

`npm ci`, lint, TypeScript, **190 tests across 12 files**, and the production build passed. The real-model semantic evaluation passed all four cases. The deployment keeps agent flags and provider credentials unset; existing public product flows remain active. The internal endpoint is expected to return 404 until explicitly configured.
