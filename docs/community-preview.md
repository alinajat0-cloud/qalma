# Community design preview — 6 October 2026

This iteration preserves Qalma’s official artwork, locked palette, and scholarly typography. Website branding now uses transparent raster-backed SVG masks; no logo glyphs were redrawn. App and favicon artwork remains enclosed.

## Implemented

- Desktop Home / Ask / Explore / Learn / Community / Give navigation, a separate personal section, five mobile destinations and a More menu.
- Editorial Home with continued learning, daily review, reader activity, discussion, illustrated story, recommended topics, giving and essays.
- Community filters for For You, Following, Discussions, Essays and Stories; five fictional reader identities and nine readable sample posts, including five stories.
- Public profiles, activity and collections; profile editing opens a local form preview, never an account write.
- Four linked public collections, browser-local saves and follows, and a Library that reflects saved topics, posts, collections and the Ask demo.
- A curated Ask comparison with answer modes, a real scholarly reference link, labelled primary reading directions, and an explicit unavailable response for unsupported questions.
- A learning dashboard, sample lesson, four recall cards, browser-local completion and consistent Home/Learn progress.
- Discovery introductions above the existing searchable topic taxonomy.
- An outbound-only giving directory, six cause categories and official Islamic Relief UK links. Destination checking is distinguished from impact verification. No donation processing or implied Qalma receipts.
- Landing-page community section and concise preview disclosures.

## Content boundaries

Names, social counts, activity, profiles, writing, stories and progress are seeded examples. Stories are fictional editorial vignettes with original code-native illustrations, not documentary photographs or reports about real beneficiaries. No Qur’an or hadith text is fabricated. Source counts are not invented. External giving links were checked against the organisation’s official page; this is not an endorsement or verification of programme outcomes.

Ask source: https://plato.stanford.edu/entries/arabic-islamic-causation/
Giving destination: https://www.islamic-relief.org.uk/giving/

## Verification

- `npm run lint`, `npm run typecheck`, `npm test`: pass, 37 tests across 5 suites.
- `npm run build`: pass.
- Desktop and 390px mobile visual checks; heading wrapping corrected.
- Browser interaction checks: seeded Ask answer and comparison mode, answer save visible in Library, review reveal/advance, Following filtering, public profile, mobile navigation/menu.
- No new runtime dependencies, environment variables, database changes, payment integrations or live AI calls.
