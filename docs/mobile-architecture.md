# Qalma: website + mobile product

## Boundaries
- `/`: public marketing site. Phone frames are labelled design previews; downloads honestly say coming soon. Existing web learning routes remain an interactive prototype for review.
- `apps/mobile`: independent Expo installation, lockfile and TypeScript config. Today / Learn / Library / Give; profile separately. Onboarding, lesson, self-review, completion and device persistence work without API credentials.
- `packages/learning`: platform-independent models, onboarding questions, 4 journeys / 20 introductory lessons, glossary, progress, review scheduling, milestones, Today/recommendation services, repository and future tutor interfaces. Existing web imports re-export these modules; no duplicate glossary is maintained.
- Existing Next.js agent, source, ingestion, authentication and database infrastructure is retained.

## Versioned APIs
`GET /api/v1/learning`: version 1 journeys, lessons and onboarding questions.
`POST /api/v1/learning`: discriminated commands `today` (profile + state), `complete` (lessonId + state), `review` (conceptId + confidence + state). Returns computed state/results; explicitly device-only persistence. JSON validation, bounded input, best-effort rate limiting. Native requests may omit Origin; foreign browser origins are rejected. This route performs no paid calls or account/database writes. Other sensitive APIs retain their original origin requirements.
`GET /api/v1/give`: published campaigns from the existing Supabase repository; clearly labelled pending-review demo appeals when unconfigured.

Profile and progress storage is behind a `LearningRepository` contract. Hosted sync must be implemented with authenticated ownership/RLS before storing a learner's profile remotely. Current stateless calculations must never be treated as authoritative rewards or account records. Personalisation currently recommends by stated subject interest; age, heritage and religious relationship do not infer beliefs. Daily time is a preference, not an adaptive lesson generator.

## Reuse and limits
Mobile directly reuses profile/state validation, onboarding questions, curriculum, progress and recall structures, milestones, review scheduling, Today selection and tutor contract. It uses React Native views rather than reusing DOM/CSS. Give's existing schema and repository remain server-side and are exposed by the versioned endpoint. The retained web prototype is not the final desktop product.

Recall is honest self-review, with a reference explanation and self-reported confidence. No semantic AI grading or fabricated accuracy. Data is stored per-device; no cloud synchronization. No new external tutor integration, production database changes or payment handling. Twenty demo lessons introduce sourced vocabulary, not a comprehensive Islamic curriculum. App Store / Play delivery requires developer accounts, signed builds, privacy/age policy and native-device QA. Website mockups are not screenshots of a shipped app.

## Verification
Web: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.
Mobile: `npm run typecheck` in apps/mobile; `npx expo export --platform ios --platform android`.
The Expo install reported 26 transitive advisories (7 moderate, 19 high), involving braces, node-forge and uuid chains. Suggested automatic fixes downgrade the framework; no forced downgrade was applied. Resolve before a store release.

## Adaptive update — 18 October 2026

[Adaptive learning](./adaptive-learning-iteration.md) supersedes earlier fixed review intervals. Source records and reading editions now have shared ownership. See [contextual Tutor](./mobile-tutor-integration.md) for authentication, evaluation and release boundaries.
