# Implementation plan and scope

## Initial inspection

The repository contained only `.git`; there was no existing application, schema, package manifest, or user-authored agent instruction file. Next.js subsequently generated its own `AGENTS.md` and `CLAUDE.md` guidance. No existing application code was overwritten.

## Chosen architecture

Next.js App Router + TypeScript + Tailwind v4, Supabase SSR/native client, PostgreSQL relational models and RLS. Native semantic form controls are sufficient for this phase; no dialog/dropdown primitive library is needed yet. Lucide supplies consistent UI icons. Zod validates input. Vitest plus PGlite test the real PostgreSQL migration without external credentials. Prettier standardizes source formatting. No AI SDK, Stripe SDK, vector engine, graph database, or microservices are installed prematurely.

## Assumptions

- The requested deliverable for this turn is the complete Phase 1 foundation, not all nine phases.
- Supabase credentials and a configured project are unavailable; read-only preview is intentional.
- Existing user data does not need migration; schema is for a new Supabase project.
- The requested full seed counts are Phase 2 work. Phase 1 uses only enough labelled metadata to demonstrate the design and navigation.
- Vercel is the target deployment environment. Building locally does not publish or create accounts with a hosting provider.
- A source-first product should never simulate scripture, scholarship citations, authenticated identities, community activity, or personal progress.

## Phase 1 completed in source

1. Scaffold, locked dependencies, strict TypeScript, Tailwind, shared visual tokens.
2. Public landing and responsive application shell; six primary destinations plus secondary account routes.
3. Supabase session refresh, verified server-side authorization, auth forms and callbacks, profile editing, default beta membership.
4. PostgreSQL schema, constraints, indexes, policies, account bootstrap and reference metadata seed.
5. Provider/infrastructure boundaries; conservative mock AI, source taxonomy, source cards and evidence policy.
6. Loading, not-found, error, unavailable, and empty states; accessible labels, focus, reduced-motion behavior and mobile navigation.
7. Database/validation tests, lint/type/build checks, responsive browser review and setup documentation.

Live authentication is implemented but requires credentials, migration, provider configuration, and an end-to-end test before it can be claimed operational.

## Later phases

| Phase | Outcome                                                                                               |
| ----- | ----------------------------------------------------------------------------------------------------- |
| 2     | Full development dataset; data-backed dashboard, learning/community previews                          |
| 3     | Ask service, evidence retrieval, citation validation, persistence, usage/rate limits                  |
| 4     | Full Explore templates, linked sources, interpretations and history                                   |
| 5     | Library save mutations, collections, notes, search                                                    |
| 6     | Learning blocks, quizzes, grading and review scheduling                                               |
| 7     | Discussion/essay publishing, threaded replies, votes, follows, reports, deterministic quality ranking |
| 8     | Context-aware moderation, protected moderator service and dashboard, appeals                          |
| 9     | Onboarding, public profiles, comprehensive accessibility/performance and live integration tests       |

Run lint, TypeScript, and meaningful tests after each phase. Keep payments disabled throughout beta.

## Foundation refinements before Phase 2

- Each workspace section has its own route module; there is no catch-all page dispatcher.
- Reusable UI primitives: Button, ButtonLink, PageHeading, EmptyState, FormFeedback.
- Desktop/mobile navigation share route matching and keep the parent section active on nested pages.
- Auth configuration is validated, profile writes require acknowledgement, and sign-out failures remain visible.
- Auth-method changes reset transient form state and are disabled while a request is pending.
- 33 automated tests pass, with zero lint or TypeScript errors and a successful production build.

Phase 2 has not begun. Later product workflows remain explicitly unavailable; no fake account/session, AI answer, saved item, or community activity is presented as real.
