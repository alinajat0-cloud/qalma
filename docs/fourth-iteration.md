# Fourth iteration · 8 October 2026

## Scope

The preview replaces invented readers, replies, follower counts, popularity, saved items and learning history with real sources and labelled original editorial reading maps. Branding and the existing responsive application shell are preserved. Old fictional post URLs redirect to appropriate new briefs; invented-person URLs return 404.

Corpus: 32 topics; 48 source records (17 SEP entries, 15 reference-only Qur’an verses, 11 institute/traditional research records, 2 Cambridge records, 1 IIIT guide, 2 public discussion references); 33 short editorial pieces; 20 selected prompts; 12 reading paths; 5 learning paths. Real author directory entries are bibliographic records, explicitly not Qalma member accounts.

The “open access” field describes public reading availability here, not a licence to reuse. Unknown licences remain unknown. Peer-review status remains unconfirmed unless separately established. Cambridge full text may need library access; summaries explicitly distinguish public extracts from inaccessible full articles. SEP publication dates come from publisher citation metadata. The current Yaqeen qadr attribution is “Anonymous Guest Author”; an older personal attribution is not silently reused. No quotes from scripture or modern translations are stored.

## Review status and limitations

All corpus records and summaries remain `pending_review`. Publisher identity, metadata, links, and summary references were checked; this is not a specialist theological or historical review. The preview shows that distinction. A production Vercel target is blocked in the root layout, and no ingestion routine promotes records to published.

Coverage is intentionally uneven: the Maturidi/Ash’ari source in this corpus explains dependence of causes on God, not every distinction in human agency. The brief says so. Historical and theological labels do not declare one school universally correct. Hadith methodology has sourced introductions; licensed hadith text and grader datasets are not yet ingested. Independent newsletters and automated Reddit ingestion remain disabled until per-source permissions/access are established. No full article or forum thread is mirrored.

Ask is deterministic, browser-side lexical/entity retrieval from these readings. It has no embeddings, live browsing, live AI, or claim of comprehensive answers. Unmatched questions return an insufficiency message with no citations. Matched questions return a labelled reading map, exposing the coverage limits. Public discussion and community material cannot ground its answers. Provider abstractions remain available for a future evidence-constrained adapter.

Saves, follows, interests, private notes, collection additions and progress are browser-local. They are not synced, visible to other users, or prepopulated. Discussion/report composers are private in-memory previews, not operational publishing/moderation queues. No payments or new remote database writes were enabled.

## Ingestion contract

1. A curator chooses a permitted source. `adapters/index.ts` is the explicit domain/mode registry. Quran is reference-only; institutes/SEP/Cambridge use curator metadata; hadith and independent-publication adapters are disabled until their permissions are recorded.
2. `discoverDOI` can fetch Crossref citation metadata. Only its fixed HTTPS API host is contacted, redirects are rejected, response size/time are bounded, and the returned DOI must match. It never fetches linked article URLs. Incoming records remain unverified/pending review.
3. `ingestMetadata` validates the source shape and URL, canonicalizes tracking-free references, derives authority from source category, checks reuse and hadith-grader requirements, and deduplicates by identity, canonical URL, DOI or verse.
4. Original summary sections pass citation-ID validation. That establishes referential integrity, not factual entailment. Human editorial review remains mandatory.
5. `transition` models draft → pending_review → approved → published, with rejection/revision paths. The prepared PostgreSQL migration is the authoritative persistence boundary: roles, authenticated reviewer identity, protected revision metadata, immutable events and source foreign keys.
6. No scheduler, public import endpoint, approval endpoint or production publishing command is enabled. The database migration is tested locally only. An authenticated operational editorial UI is deferred until a dedicated staging database and human review process exist.

## Acceptance checks

- `npm ci`, lint, Next route-aware typecheck, 55 tests in seven suites, production build.
- Tests cover authority ordering; every source/brief/path/author reference; perspective labels; URL/DOI/verse deduplication; ND/open-access handling; hadith text rights and graders; nonexistent citation rejection; unsupported Ask questions; external/native labels; Crossref identity and pending status; real PostgreSQL RLS/review/publication and withdrawal behavior.
- All 48 source URLs returned HTTP 200 during link checking on 8 October 2026. Accessibility or publisher content can change later.
- Browser journey: Home interest selection; brief with four labelled approaches; save to Library; add to “Things I want to understand”; navigate away and confirm persistence; Ask comparison; unsupported query; source-linked private discussion draft.
- Desktop and 390px mobile visual checks preserve the official artwork and palette. Mobile Home and brief pages have no horizontal overflow. No client console errors observed in the tested journey.

## Local review

Run `npm ci && npm run dev` and open `/home`. The footer identifies “Research preview 04”. Useful routes: `/briefs/free-will-qadr`, `/briefs/women-in-islam`, `/briefs/wider-qadr`, `/ask?q=Free%20will%20and%20qadr`, `/collections`, `/learn`, `/library`, and `/profile`.

No environment variables or live credentials are required. Do not deploy this corpus as production-approved scholarship. Human specialist review and integration of real account-backed persistence are separate launch requirements.
