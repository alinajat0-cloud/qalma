# Public design-review preview

Deploy the current Qalma foundation as a Vercel **preview**, with no database or payment changes.

## Environment

No user-supplied environment variables or secrets are required for the read-only preview.

- Leave `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` **both unset**. This enables the existing read-only preview. Partial configuration is rejected.
- Leave `OPENAI_API_KEY`, `POSTHOG_KEY`, `POSTHOG_HOST` unset. AI uses its existing mock provider, and analytics sends no events.
- Leave `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED` unset (Google login stays disabled).
- `NEXT_PUBLIC_SITE_URL` is optional. When absent, the app uses Vercel's automatically supplied `VERCEL_URL` to build HTTPS metadata URLs. Locally, it falls back to `http://localhost:3000`.
- Payments are not enabled. No production migration or seed command is part of the build.

Do not upload `.env.local` or run `vercel env pull` into a tracked file. `.env.example` contains empty placeholders and a localhost example, never live credentials.

## Verification

```sh
npm ci
npm run lint
npm run typecheck
npm test
npm run build
```

Dependencies are locked. `vercel.json` selects Next.js, `npm ci`, and `npm run build`; Next.js owns the output directory. No static-export configuration is appropriate for this server-rendered application.

## Authentication and deploy

If the CLI is not installed, use the official npm package without adding a project dependency:

```sh
npm exec --yes --package=vercel -- vercel login
npm exec --yes --package=vercel -- vercel
```

Choose the intended account/team, create/link project `qalma`, use the repository root and detected Next.js settings, and deploy **without** `--prod`.

The account owner may need to open Vercel → project → Settings → Deployment Protection and permit public access for this design-review preview. A URL alone is insufficient: verify it from a signed-out/private browser or another device, with no Vercel login and no bypass token in the URL. Only change protection for this preview project/environment, not other projects.

## GitHub

The repository should be named `qalma`. Prefer a private source repository unless the owner explicitly chooses public source visibility; the deployed preview can still be public. Push the reviewed clean commit after authenticating to the intended GitHub account. Never put credentials in a Git remote URL.

## Review scope

The community design preview includes fictional profiles, sample writing and stories, public collections, browser-local saves/follows, a curated Ask demonstration, learning recall interactions and an outbound giving directory. Live AI, real accounts, community publishing, server-side persistence and payment processing remain disabled. See `community-preview.md` for the scope and verification.

The existing development-only ESLint dependency advisory is documented in `docs/verification.md`; no forced downgrade is part of deployment preparation.

## Local preparation results (6 October 2026)

- Installed dependencies are complete (`npm ls --depth=0`); no application dependency reinstall was necessary.
- Lint and route-aware TypeScript checks pass; all 35 tests pass.
- Production build succeeds locally.
- No local `.env` files exist apart from the empty/example template. Ignore rules exclude environment files, deployment state, private key files, build output, and local review captures.
- A source/lockfile scan found no credential tokens. The one credential-URL match is an intentional invalid-configuration test fixture (`example.com`), not a credential.
- Local screenshots were archived outside the repository; official brand source files remain intact.
- No payments, database migrations, account provisioning, or product feature changes were performed.
