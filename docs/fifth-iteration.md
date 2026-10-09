# Iteration five — 9 October 2026

## Shipped behaviour

- Locked Qalma logo and four brand colours preserved. Home has For You / Following / New, collapsed interests, two-line card descriptions, compact source counts and restrained gold accents.
- Readings use overview, key ideas, expandable perspectives, sources and discussion. Three verified Met public-domain objects replace code-drawn motifs on relevant topics. Rights, creator, date, object URL, contextual caption and alt text are in `src/lib/content/images.ts`. No generated artwork or copied papers.
- Ask runs the pretrained `Xenova/all-MiniLM-L6-v2` quantized sentence encoder in a browser Web Worker via Transformers.js. Corpus and query embeddings use mean pooling, normalization and cosine similarity, with a 0.42 candidate floor. Spelling/concept expansion gives immediate offline results; the UI distinguishes fallback from model readiness. Model files download from Hugging Face on first use; questions remain on-device. Vetted corpus citations only; discovered works and public discussion never become automatic answer grounding.
- Ask displays a short extractive synthesis of existing editorial summaries, compact expandable perspectives and sources, follow-up, save and discussion actions. It does not invent a novel generative answer.
- A 37-domain ontology links aliases to the closest curated reading, explicitly avoiding claims of comprehensive coverage.
- Academic discovery queries OpenAlex, Crossref and DOAJ through `/api/literature?topic=<known-slug>`. Fixed provider hosts, known topic queries only, bounded response size, timeouts, schema validation and one-hour cache. Metadata includes identifiers, authors, dates, publication, citations, OA, licence and permitted full-text links. Crossref licence alone never implies OA. DOAJ abstracts appear only under reported CC0/CC BY/CC BY-SA; other uncertain abstracts are omitted. No remote database writes or mirrored articles. Provider outages are independent and visible.
- Recall offers passage selection (plus keyboard passage picker), notes, two passage exercises or 4–5 article exercises, mandatory attempt/explicit unknown, cited reference answers, local feedback and self-rated spacing. Optional browser speech input starts only on user action; the browser may use its own remote speech service. Text remains available. Review again/Almost/Got it/Easy begin at 1/3/7/14 days, with later successful intervals extended and capped at 90 days. Library has Saved / Collections / Notes / Recall and real browser-local due counts.

## Deliberate limits / unfinished provider-dependent scope

Recall currently uses deterministic passage-grounded question templates and transparent word-overlap feedback, **not generative AI question writing or semantic AI grading**. A generative evaluator is not connected. Reference answers are exact editorial passages and links, so this fallback cannot invent a source or grade theological truth. This is a working retrieval-practice flow, but the brief's generative AI evaluator remains outstanding.

OpenAlex anonymous requests were unavailable during local verification; Crossref and DOAJ responded. The adapter is integrated and reports availability honestly; no account/API credential has been configured. No production AI, database, payment or service-role key is set. All editorial material remains pending specialist review. Browser storage is not cross-device account sync. Speech transcription support depends on browser capability and permission.

## Verification

`npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.

Automated tests cover concept aliases, semantic ranking inputs and weak-match fallback, authority/citation integrity, OA/licence handling, unsafe links, provider failures, museum metadata, recall grounding/tampering, reveal gating and scheduling.

Browser checks: pretrained model ready; user’s fate question and a conversational paraphrase retrieve qadar; refrigerator question refuses unsupported answer; live catalogue search; five-question article recall, attempted answer, rating and persisted due count; two-question passage flow; 390px Home and Recall without horizontal overflow. Mobile passage toolbar moved above bottom navigation after a real interaction uncovered overlap.

## Provider documentation

- https://huggingface.co/docs/transformers.js/pipelines
- https://help.openalex.org/api/authentication/
- https://www.crossref.org/documentation/retrieve-metadata/rest-api/
- https://doaj.org/api/v2/docs
- https://doaj.org/terms/
- https://metmuseum.github.io/

Deploy with `vercel deploy --target=preview --yes --scope elinajat0-5224`. Keep production credentials unset and verify anonymous HTTPS access to the new deployment.
