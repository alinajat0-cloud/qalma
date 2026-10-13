# Qalma · fourth iteration

A source-first Islamic knowledge and research preview built with Next.js 16, React 19, TypeScript, Tailwind, and a Supabase/PostgreSQL foundation. The official Qalma artwork and locked emerald, charcoal, ivory, and gold palette are preserved.

## Current preview

- 32 connected topics, 48 real source records, 33 short editorial reading maps, 20 discussion prompts, 12 reading paths, and five guided learning paths.
- Home recommendations respond to locally selected interests. Explore links topics to briefs, sources, perspectives, authors, and related reading.
- Universal lexical search covers topics, questions, sources, real authors, collections, briefs, and saved Ask reading maps. It does not claim semantic search or index invented community posts.
- Ask retrieves from the curated corpus, orders evidence by source category, displays only existing citations, and declines unsupported queries. It assembles original editorial summaries; it is not a live generative AI service or a personal fatwa service.
- Private saves, collections, notes, follows, and reading progress persist in this browser. There is no account sync and no seeded personal activity.
- External discourse is visibly external. The Community composer prepares a private, in-memory draft with source prompts; nothing is published or submitted.
- Source records expose author, institution, dates where checked, perspective, licence, access status, verification, and provenance. No scripture translation, hadith wording, full paper, or comment thread has been copied.

All editorial summaries are labelled **specialist review pending**. They are available for this design/research preview, not automatically approved for production. A production-target Vercel deployment is blocked at the root layout; use `--target=preview`. The ingestion library has no automatic publishing job.

## Run locally

Use a current supported Node LTS (Vercel uses Node 24; local verification used Node 26).

```sh
npm ci
npm run dev
```

Open http://localhost:3000/home. **No environment file or credential is required.** Leave both Supabase variables unset for the anonymous preview.

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm start
```

Tests use Vitest and an isolated PGlite PostgreSQL instance. All three actual migrations are executed against a minimal Supabase Auth contract. No remote database is touched.

## Architecture

```text
src/app/(workspace)/  Connected Home, Explore, brief/source detail, Ask,
                      Community, reading paths, Learn, Library, Profile
src/components/       Existing brand/navigation/UI, editorial cards, local interactions
src/lib/content/      Versioned corpus and runtime-validated source types
  adapters/           Allowlisted manual metadata ingestion; Crossref DOI lookup
  normalize.ts        Canonical URLs and metadata
  classify.ts         Evidence categories and retrieval ordering
  deduplicate.ts      ID, URL, DOI, and verse deduplication
  licensing.ts        Conservative reuse permissions, hadith text/grader checks
  provenance.ts       Editorial transitions and origin labelling
  summarize.ts        Citation validation before human review
  retrieve.ts         Deterministic corpus retrieval; no fabricated citations
src/lib/ai/           Existing provider interface, evidence policy, conservative mock
src/lib/auth/         Server authorization and input validation
src/lib/supabase/     Cookie-aware SSR client; no privileged client credentials
supabase/migrations/  Foundation + future editorial storage, RLS, review/audit triggers
```

The fourth-iteration migration is **prepared and locally tested, not applied to a live database**. It adds content sources, editorials, foreign-key-backed citations and immutable review events. Admin/moderator roles must be provisioned by a trusted operator; signup metadata cannot grant them. Anonymous readers see published records only. A content edit requires renewed review, missing/unpublished citations block publication, and withdrawing a source hides dependent editorials.

The original `supabase/seed.sql` remains a small Phase 1 database fixture used by foundation tests. The current preview corpus is `src/lib/content/seed.json`; it is not imported into Supabase at build or deploy time.

## Ingestion and editorial review

See [fourth-iteration scope and runbook](docs/fourth-iteration.md). `ingestMetadata` accepts only supported, allowlisted metadata and returns `pending_review`; duplicate records are returned without republishing. `discoverDOI` performs a bounded Crossref metadata request when explicitly invoked by an operator. It does not download papers or infer reuse licences. Hadith text ingestion and public-forum API polling remain disabled pending permitted access and licensing. There is no unauthenticated editorial approval endpoint.

## Environment and deployment

No user-supplied variables are used for the preview. Vercel supplies `VERCEL_URL` for metadata and `VERCEL_ENV` for the production guard. Keep database, payment, AI and analytics credentials unset. Optional `NEXT_PUBLIC_SITE_URL` is a validated canonical origin. Live Supabase authentication remains available in the foundation but is outside this anonymous preview’s operational scope.

Private repository: https://github.com/alinajat0-cloud/qalma

Vercel project: `qalma`, scope `elinajat0-5224`.

```sh
npm exec --yes --package=vercel -- vercel deploy --target=preview --yes --scope elinajat0-5224
```

Never use `--prod` for this editorial preview, never commit `.env` files, and never run database migrations as part of deployment. See [preview deployment](docs/public-preview.md) and [verification](docs/verification.md). Five existing high-severity development-only ESLint dependency advisories are documented; no forced dependency downgrade was made.

### Iteration five

The current build adds on-device semantic Ask search, live scholarly metadata discovery, museum imagery, progressive reading and a browser-local Recall library. See [iteration-five notes](docs/fifth-iteration.md) for architecture, verification and remaining provider-dependent limitations. No environment variables are required for the preview. Model assets download to the browser on first Ask use; network failure falls back to the local concept index. Recall uses transparent local feedback rather than a connected generative evaluator.

### Iteration six — learning-first preview

Home now leads with a clear learning promise, one daily item and subject guides. New routes cover ten subjects, eleven glossary terms, onboarding, My Qalma, two humanitarian context briefs and an admin Give workspace. Library separates highlights, glossary and recall. See [iteration-six delivery and limitations](docs/sixth-iteration.md). No new credentials or production database changes are required.

## Iteration 7

See [the reading, Ask and semantic tutoring report](docs/seventh-iteration.md) for shipped capabilities, actual content counts, dependencies and beta limitations. Run locally with `npm ci`, `npm run dev`, then open `http://localhost:3000`. Validate with `npm run check` and `npm run build`.

## Agent foundation

The new provider-agnostic agent layer is separate from the current public flows and disabled by default. See [architecture, evaluation results and local commands](docs/agent-foundation.md) and [captured examples](docs/agent-examples.json). Run `npm run agents:demo -- ask 'What is Umrah?'` for credential-free evidence retrieval. OpenAI and Anthropic require explicit server-side keys/model IDs; no credentials are needed for the public preview.
