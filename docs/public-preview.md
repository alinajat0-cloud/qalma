# Public design-review preview

Deploy the current Qalma foundation as a Vercel **preview**, with no database or payment changes.

## Environment

No user-supplied environment variables or secrets are required for the read-only preview.

- Leave `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` **both unset**. This enables the existing read-only preview. Partial configuration is rejected.
- Leave `OPENAI_API_KEY`, `POSTHOG_KEY`, `POSTHOG_HOST` unset. Ask uses browser-side corpus retrieval, the provider abstraction retains its mock, and analytics sends no events.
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

The fourth iteration contains source-backed editorial readings and connected research. No fictional users or engagement remain. See [fourth-iteration scope, limits and checks](fourth-iteration.md). All summaries are specialist-review-pending; publication is not automatic. Local-only saves, follows, notes and learning progress work without credentials. Discussion drafts are not published.

The production-target guard requires this build to be deployed with `--target=preview`. No database migration or payment activation is performed. The original foundation authentication and security tests remain in place.

The five existing high-severity development-only ESLint dependency advisories remain documented in `verification.md`; no forced downgrade is part of this content iteration.
