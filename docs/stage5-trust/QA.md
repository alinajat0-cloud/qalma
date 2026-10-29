# Stage 5 verification — 28 October 2026

## Results

- Full regression suite: **534 tests passed in 30 files**, including **48 new governance tests**. No skipped tests.
- Root lint and typecheck: passed.
- Mobile typecheck: passed.
- `npm run trust:check`: passed; 20 lesson projections checked, 44 explicitly documented draft provenance gaps.
- `npm run build -- --webpack`: passed, including trust prebuild validation and all 18 static pages.
- Expo export: iOS, Android and web passed to `/tmp/qalma-stage5-export`.
- Exported bundle scan: internal migration actor reference, issue marker, `humanApproval` and `privateNotes` absent from web/iOS/Android artifacts. The mobile graph imports only the generated public projection; service references in `public.ts` are TypeScript-only imports.
- `git diff --check`: passed.

## Coverage

The new suite tests exact 20-lesson migration, draft/pending labels, no production promotion, public projection privacy, source/context lookup, reverse dependencies, canonical locator shape, missing/deprecated sources, incomplete claim support, school-specific perspective requirements, structured disagreement errors, blocking issues, deterministic eligibility, explicit human-action contracts, material/non-material revisions, snapshot preservation, stale reviews, review/publication references, configured sensitive review scopes, Tutor refusal for current drafts/personal rulings, common Today/Learn release decisions, retained learner completion and Review provenance.

Synthetic approvals and disagreement positions exist only in test fixtures. No test fixture approval is included in the actual ledger. Existing Stage 1–4 regressions remain in the passing total.

## Native QA — 28–29 October 2026

Device Hub was initially blocked by the locked Mac. After the owner unlocked it, the existing **Qalma Stage 4 QA** iPhone 17 / iOS 26.0 simulator was used with the Stage 5 JavaScript bundle. The app was relaunched to load that bundle; no simulator data was reset.

Actually exercised:

1. Cold relaunch returned to Today with the existing unfinished Hadith lesson and primary Journey retained, without replaying onboarding.
2. Continue opened the real lesson and displayed “Beta lesson · Sources are included. Specialist review is still pending.”
3. Sources & context displayed the existing Hadith references and explicitly distinguished metadata checks from scholarly review.
4. Path opened the Isnad pilot. Its Yaqeen source panel showed the source title, author (Muntasir Zaman), institution, supporting role, existing claim wording, and the relationship to the Isnad explanation.
5. The same panel explicitly displayed “Precise locator verification pending” and “Claim support is awaiting verification,” rather than claiming verified support.
6. Leaving the pilot returned to Today with Isnad as the saved unfinished lesson and Following the thread as the retained primary Journey.
7. Learn → Revelation & Scripture showed Hadith as available and Qur'an/Tafsir/Hadith Sciences as coming soon. The Qur'an page explained its planned status and provided no Start action.

The simulator's development warning overlay obscured the source drawer's bottom control during the continuation; the backdrop dismissed the drawer successfully. No code change was made on the basis of an obscured development control.

Not exercised natively: synthetic internal/retired/revised-content fixtures, complete Review sessions with the new provenance fields, the older separate simulator's completion history, full VoiceOver/large-font matrix, or physical iOS/Android devices. These are not inferred from unit tests or exports. Qur'an/Hadith locator formatting is covered in automated tests; the native source-panel pilot inspected was Isnad, whose precise locator is explicitly pending.

## Operational limits

The current app is a controlled beta. Every existing lesson remains draft, and the future Tutor permitted-knowledge service returns no claims from these drafts. Production release still requires human provenance completion and appropriate reviews. No public deployment or production database change was performed as part of this iteration.
