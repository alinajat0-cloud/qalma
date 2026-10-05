# Qalma

A source-first Islamic knowledge, learning, research, and community platform. This repository implements **Phase 1: foundation**, not the complete MVP. The visual language is a quiet library at night: charcoal, deep emerald, cream, and restrained manuscript-gold accents.

## What works now

- Public landing page, responsive reading room, six primary navigation destinations, profile/settings, membership and editorial-policy pages.
- Searchable/filterable development topic previews with honest unavailable/empty states.
- Supabase email/password login, registration, magic links, PKCE callback, email confirmation, optional Google OAuth, sign-out, and server-authorized profile updates.
- Without credentials: a clearly labelled **read-only preview**. It never creates a fake authenticated identity or writes user data to browser storage.
- PostgreSQL schema for the planned modular monolith, with RLS on every table, account bootstrap, beta memberships, UUIDs, timestamps, indexes, source provenance constraints, and foreign-key-backed relationships.
- Shared source cards distinguish primary text, classical interpretation, academic work, and community opinion. Scripture/hadith content is not invented.
- Typed AI-provider and infrastructure contracts. Only a conservative mock provider is enabled.

Ask, active learning, personal saves, community publishing, and moderation are deliberately not functional yet. Their routes explain the planned phase. See [implementation plan](docs/implementation-plan.md).

## Run locally

Use Node.js 22 LTS or newer supported by Next.js (development verification used Node 26). npm and a lockfile are included.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. Leaving both Supabase variables empty enables preview mode. Partial or invalid configuration fails closed rather than silently enabling preview access. No external images or font downloads are required. The local preview uses operating-system fonts with Arabic fallbacks; scripture display has `lang="ar"`, RTL direction, and spacious line-height.

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm start
```

`npm test` runs Vitest and an isolated PGlite PostgreSQL instance. It applies the actual migration to a minimal Supabase Auth contract and tests role-based access using PostgreSQL roles. It does not require Docker or a remote database. This is not a substitute for a final integration test against your real Supabase project.

## Environment

| Variable                               | Purpose                                                                    |
| -------------------------------------- | -------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`             | Supabase project API URL                                                   |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public publishable key; safe for the browser; RLS enforces access          |
| `NEXT_PUBLIC_SITE_URL`                 | Canonical origin, e.g. `https://qalamdan.example`; used for auth redirects |
| `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED`      | `true` only after Google OAuth is configured in Supabase                   |
| `AI_PROVIDER`                          | Reserved; mock is the only implemented adapter                             |
| `OPENAI_API_KEY`                       | Reserved server secret; not consumed in Phase 1                            |
| `POSTHOG_KEY`, `POSTHOG_HOST`          | Reserved; no analytics events are sent in Phase 1                          |

Never expose Supabase service-role credentials, AI keys, Stripe secrets, or other privileged keys with the `NEXT_PUBLIC_` prefix. This implementation does not need a service-role key. Public variables must be present during the production build; rebuild after changing them. Payments are disabled and no Stripe SDK is installed.

## Database setup

1. Create a **new** Supabase project and enable email authentication. The bootstrap trigger expects a new project; if migrating existing users, backfill `public.users`, `profiles`, `user_roles`, and `subscriptions` before enabling application access.
2. Run `supabase/migrations/202610050001_foundation.sql` using the project's SQL editor, or use the Supabase CLI after `supabase init`, `supabase link`, and `supabase db push`. Review the target project before applying changes.
3. For development only, run `supabase/seed.sql`. It is repeatable and provides nine labelled topics and a single Qur'an reference with **no verse text**. The complete seed dataset is scheduled for Phase 2.
4. Set the public project URL/key in `.env.local`, then restart Next.js.
5. In Supabase Auth URL Configuration, set Site URL and allow `http://localhost:3000/auth/callback` and your production `/auth/callback`. Avoid wildcard production redirect URLs.
6. Keep email confirmation enabled. The default Supabase email flow returns to the supplied PKCE callback. For cross-device email confirmation, a custom template can link to `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email`; the confirmation route accepts only email-related token types.
7. Configure production SMTP and Supabase's authentication rate limits. Optionally configure Google OAuth and then enable the Google environment flag.
8. Validate account creation, inbox delivery, expired/consumed links, sign-out, profile updates, and anonymous route protection with real test accounts before launch.

The private application switches from preview to authenticated access when both Supabase variables are supplied. Authentication uses verified `getUser()` calls at data/mutation boundaries; the Next.js proxy refreshes session cookies. Next.js Server Actions supply POST/origin checking, while authorization is repeated inside mutations. Authentication pages provide friendly errors rather than backend error details. Supabase handles credential storage and provider-side authentication throttling.

The foundation topic catalog is deliberately local and read-only even with live authentication. Phase 2 will connect the home content to repository-backed records. `src/lib/catalog.ts` and `supabase/seed.sql` currently describe matching preview fixtures.

## Architecture

```text
src/
  app/
    (workspace)/        Authenticated shell (read-only when unconfigured)
    auth/               Server actions, PKCE and email-token callbacks
    login/              Accessible auth forms
    about/, pricing/    Public product information
  components/           Brand, navigation, topic browser, source cards, forms
    ui/                 Shared buttons, headings, empty states and form feedback
  lib/
    navigation/         Route matching shared by desktop and mobile navigation
    auth/               Server session and input validation
    supabase/           Cookie-aware server client
    ai/                 Provider contract, evidence policy, safe mock
    services/           Search, storage, rate-limit, analytics, entitlement contracts
    catalog.ts          Labelled Phase 1 preview metadata and source taxonomy
supabase/
  migrations/           PostgreSQL schema, grants, RLS, triggers and indexes
  seed.sql              Idempotent development metadata
tests/                 Validation and PostgreSQL ownership/security tests
docs/                  Architecture, phase plan and verification notes
```

Server Components own session-aware pages. Client Components are limited to interactive navigation, filters, and forms. React escapes user text; raw HTML and unsafe Markdown are not rendered. Source categories are taxonomy, not truth scores. Live AI implementation must validate citations against retrieved records, adhere to `RESEARCH_POLICY`, track usage, and enforce rate limits before exposure.

### Data relationships

- Topics link to topics, sources, scholars, books, schools, and historical periods through join tables.
- `sources` carries shared citation/provenance metadata; `quran_verses` and `hadiths` carry their distinct reference fields.
- Scholars link to people and schools; books link to scholar authors and sources link to books.
- Profiles are separate from private accounts; roles and subscriptions cannot be self-promoted.
- Collections and saved items use composite ownership constraints. Saved items use concrete foreign keys, not unenforced generic IDs.
- Conversations own messages and source links. AI usage records model, tokens, latency, and estimated cost.
- Comments enforce same-post parent relationships. Posts, reports, moderation actions, and appeals are separate records.
- Quizzes, attempts, and progress support a future simple review-interval scheduler.

Public access is limited to published editorial records and approved community content. Personal records are owner-scoped. Profiles are private by default. Community mutations, grading, role management, moderation, and AI usage writes are denied to clients until the corresponding authorized services are implemented. Public collection publishing is also deferred; `is_public` does not currently make private notes readable. Quiz answers have no client read policy.

The migration uses PostgreSQL full-text vectors and GIN indexes. Search and semantic-search contracts allow a later pgvector or external search adapter. Supabase's HTTP client avoids application-managed SQL connections; use pooled connections for future server-side SQL jobs. All new accounts receive `beta_unlocked`. Premium feature checks can later read the server-owned subscription row; there are only Free and Qalamdan+ memberships.

## Deployment

The project is ready to build on Vercel; **nothing has been deployed**. Import the repository, select Next.js, configure environment variables for the target environment, apply the migration separately to Supabase, configure auth redirects, and deploy. Use HTTPS and a canonical `NEXT_PUBLIC_SITE_URL`. Never share caches for authenticated pages. Production app pages are explicitly dynamic and proxy responses are private/no-store.

Before public launch, connect and integration-test real Supabase auth; add an operational error-reporting provider, production SMTP, shared application rate limiting before AI/community launches, and perform an accessibility/security review. Rate limiting, storage, analytics, semantic search, and payment integration are contracts rather than pretend operational services.

## Next phase

**Phase 2: Home.** Add the complete labelled seed dataset (including accurate reference-only scripture/hadith records), repository-backed dashboard data, continue-learning/exploring, community previews, and reusable content components. Continue the requested sequence: Ask → Explore → Library → Learn → Discuss → Moderation → polish.

## Phase 1 foundation refinements

Workspace destinations use separate App Router pages rather than a catch-all dispatcher. Nested topics retain the Explore navigation state; unknown paths return 404. Shared buttons, headings, empty states, and form feedback live in `src/components/ui`. Mobile inputs use a readable 16px size and category/method buttons have at least 44px touch targets. Authentication form state resets on a method change, and switching is disabled during submission. Profile save success requires a returned database row; sign-out failures are surfaced rather than silently treated as successful.

`npm run typecheck` regenerates Next.js route types first, so route changes cannot leave stale generated imports in CI. Authentication service-action tests mock the external provider; live email/OAuth verification still requires a configured Supabase project.

## Official Qalma branding

The visible brand is now **Qalma**, using the official user-supplied wordmark and standalone icon. Brand assets are direct crops of the supplied screenshot; originals, exact crop coordinates, and usage rules are documented in `public/brand/README.md`. No logo was generated or redrawn. The dark interface uses emerald `#0F4D3C`, charcoal `#1F1F1D`, ivory `#F7F3E9`, and gold `#C9A96B`, with derived secondary tones. Brand components cover public/auth/sidebar/mobile headers and loading/empty states; metadata references the same artwork.
