# Iteration six: learning-first Qalma

Prepared 12 October 2026. This is a public design/product preview, not a production launch. The locked logo and four brand colours are unchanged.

## Delivered

- Clear learning promise on landing and Home; one date-selected Today on Qalma module, ten subject guides, continued reading and featured briefs. Six primary navigation items; Community is secondary.
- On-device semantic Ask retained, including remembering Allah → dhikr. Cited answers link into articles, glossary and recall. OpenAlex, Crossref and DOAJ scholarly discovery remain available.
- Eleven structured glossary entries with Arabic, transliteration, roots, literal/contextual meaning, primary/root-family references, related concepts, private saves and grounded recall. Inline pop-ups use an accessible native dialog rendered outside article paragraphs.
- Highlight actions: save, note, remember, explain term and clarify. Known terms show reviewed-source metadata and editorial definitions. Unknown text shows the article's existing plain-language overview, explicitly not a new translation. No scripture or machine translation is invented.
- Learn separates due review, readings in progress, completed readings and paths. Library has Saved, Collections, Notes, Highlights, Glossary and Recall. Recall requires an attempt or “I don’t know” before feedback, supports optional browser speech recognition and schedules reviews.
- Private interest onboarding recommends three subjects, three briefs and one path. Default private collection and first-save prompt. New email signups redirect into onboarding when auth is configured.
- My Qalma has browser-local reflection notes and an optional counter sourced to Sahih Muslim 596a. Privacy controls explain browser storage and allow local deletion. Diagnostics are opt-in, tab-local event counts with no text, subject IDs, URLs or personal profiles.
- Two dated humanitarian introductions connect Sudan and Palestine context to official provider appeals. Amounts remain unknown, with no synthetic totals, progress, images or donors. Payment stays on the original provider site.
- Admin appeal editor supports known metadata snapshots or manual entry, optional licensed local imagery, local drafts, authenticated server saves, submission, approval, publication and withdrawal. The API verifies a server-assigned admin role, origin, schema and optimistic revision. PostgreSQL RLS and triggers enforce transitions, fresh verification, immutable audit history and renewed review after fact changes. No live payment or provider-total feed is connected.

## Verification

`npm ci`, lint, typecheck, 100 Vitest tests and production build pass. The tests include real PostgreSQL execution of all three migrations, unauthorized fundraiser writes, approval sequence, audit protections, aliases, citations, stale totals, URL validation, image rights and private defaults. Browser checks cover desktop/mobile, Ask → term → recall → scheduled Library review, subject guides and Give. Production dependency audit: zero reported vulnerabilities.

A cached Turbopack failure from sandbox port restrictions was moved out of `.next/cache/turbopack`; the normal production build then succeeded outside the sandbox. No dependency downgrade or application workaround was needed.

## Preview limits and beta work

- The curated corpus, glossary and daily selection are editorial preview data awaiting specialist review. The daily pool contains six sourced selections; it is not a live editorial CMS or a generated quote feed. Contemporary coverage is two short humanitarian introductions plus existing topics, not exhaustive crisis reporting. Add more reviewed content and approved quotation permissions before beta.
- Give's two fixtures are official-source snapshots labelled pending human approval. Configured database mode displays only published records; no preview fixture can grant server approval. New providers require an explicit allowlist review. No automated fundraiser scraping or live totals adapter is enabled.
- Apply `202610110001_learning_give.sql` only through a separately reviewed database rollout. It was tested locally, not applied remotely. Configure Supabase and provision a trusted admin before using server approval. Test a complete real-account workflow in staging before beta.
- Saves, interests, journals, highlights and recall remain in this browser, not cloud-synchronised or encrypted storage. Do not use this preview for sensitive private material on shared devices. Existing Supabase owner-scoped foundation tables are available for subsequent integration.
- Recall questions and feedback are deterministic and passage-based, not a connected generative evaluator. Feedback explicitly reports lexical overlap and supplies the source passage; it does not certify theological correctness. General selected-text simplification and approved Arabic translation coverage need a grounded provider/editorial expansion.
- Semantic model files download from Hugging Face on first use; queries remain on-device. Network/model failure uses the existing concept fallback. Scholarly APIs can rate-limit independently. Browser voice support varies and may use the browser vendor's speech service after explicit user action.
- Analytics has no server collector. Optional argument/media-analysis content remains future work. Accounts, cloud persistence, operational monitoring and editorial sign-off still require staging and beta rollout work. The build is deployable for anonymous review; it is not fully production-ready.

## Environment

No user-provided environment variables, AI keys, payment secrets or production database credentials are needed for the preview. Vercel supplies `VERCEL_URL` and `VERCEL_ENV`. Keep the production deployment guard enabled and deploy with `--target=preview`.

For a separately authorised live-auth staging setup: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and canonical `NEXT_PUBLIC_SITE_URL`; optional Google auth requires provider configuration. Never put a service-role or AI secret in a `NEXT_PUBLIC_` variable. No new service-role credential is used by Give.

## Local run

```sh
npm ci
npm run dev
# http://localhost:3000/home
npm run check
npm run build
npm start
```

Keep `.env` absent for anonymous preview. Existing `/explore/[slug]`, article, source, collection, profile and community routes remain available.
