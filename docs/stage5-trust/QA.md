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

## Native QA limitation

Device Hub was attempted twice for Stage 5. Both attempts reported: “The Mac is locked and automatic unlock could not unlock it.” An unlock request was sent while automated checks continued.

Consequently **no Stage 5 native interaction flow is claimed as verified**. The lesson Beta label, source relationship/locator panel, planned-content launch protection, existing-progress preservation and Today/Learn flows need a native smoke pass once the Mac is available. Stage 4 observations are not relabelled as Stage 5 evidence. Expo exports establish bundling only, not native interaction correctness. Physical iOS/Android and full accessibility testing also remain unverified.

No learner data was reset, and no simulator content was erased for this iteration.

## Operational limits

The current app is a controlled beta. Every existing lesson remains draft, and the future Tutor permitted-knowledge service returns no claims from these drafts. Production release still requires human provenance completion and appropriate reviews. No public deployment or production database change was performed as part of this iteration.
