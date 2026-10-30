# Stage 7 — Give maturity

## A. Give architecture

The mobile Give tab now leads through place → context → cause → project → partner/evidence. The independent `packages/giving/maturity` domain owns validation, eligibility, projections and handoff. React screens do not own publishing decisions. The new read-only `/api/v2/give` exposes home, `?place=id`, and `?project=id` projections with `no-store`. Existing v1 fundraising API and web editorial tools remain compatibility surfaces; they do not activate Stage 7 mobile projects.

## B. Initial places

Gaza, Sudan, Yemen, Syria, Somalia, Pakistan, Uyghur humanitarian context. All seven currently have `context_only` status. Canonical names, alternate labels, region types, dated background, causes and source IDs are explicit. No invented locality entities, statistics, projects or beneficiaries. The two existing appeal IDs (`sudan-islamic-relief`, `palestine-unicef`) are preserved as planned, unverified records.

## C. Partner verification

Partner statuses: pending, verified, expired, rejected, suspended. A verified status alone is insufficient. Eligibility requires a matching revision receipt, review within 90 days, unexpired review date, identity/ownership/contact/recent-activity checks, and registration evidence when applicable. Official domains are exact allowlists. Both actual partners remain pending; visiting their public pages did not approve them.

Human editorial approval is required outside this agent workflow. See GOVERNANCE.md. No AI approval operation or public mutation endpoint is implemented.

## D. Project verification

Requires active status, verified metadata, explicit revision-matched human review, geography/evidence/ownership/dignity checks, active contextual place, consistent causes, current evidence, and a recently checked donation route. Project/evidence freshness: 30 days. Context checks: 90 days. Link checks: 14 days plus explicit expiry. Changing the reviewed donation URL fails closed. Suspension preserves history and removes eligibility.

## E. Human stories

Strict story schema records source, consent and image-rights status. Identifiable stories require supporting consent evidence. Images require supporting rights evidence. No real beneficiary stories or photographs ship in Stage 7. Private consent documents must stay in restricted editorial storage; only safe review attestations may enter the public registry.

## F. Impact claims

Claims need text, attribution, date, scope, and a specific source supported by attached evidence. Stale or unsupported claims disable publication and are withheld from learner projections. No monetary conversion, live counter, target or funding bar is fabricated. No impact claims currently ship. Zakat defaults to not_claimed; a `verified` label remains blocked until a separate reliable framework exists.

## G. Donation handoff

Only eligible projects expose giving options. Confirmation names the partner and explains that Qalma processes no money. Final confirmation rechecks eligibility and requires a fresh, credential-free response from the configured HTTPS Qalma API matching the same project and reviewed URL; server suspension overrides an older bundle. Missing API configuration, no connection, mismatch or failed browser opening yields a safe message. Cancel invalidates a pending availability check. The result says “Donation page opened” and explicitly cannot confirm a donation. No completion artwork is used, no payment callback exists, and no money was sent during QA.

## H. Context-only places

Every place can be read without any project. Uyghur context has no invented fundraiser. Empty states explain that no verified opportunity is available. Pending records remain inspectable, with no donation CTA.

## I. Trust and freshness

Place context, sources, projects, partner reviews and evidence expose exact relevant dates. Reports are attributed and dated; old reports are historical background, not live assessments. Evidence disclosure distinguishes source-page existence from completed charity verification. Public API projections omit review receipt IDs/checklists and permit no private notes.

Context sources accessed during implementation:

- [Gaza: UNICEF February 2026 update](https://www.unicef.org/sop/reports/unicef-state-palestine-humanitarian-situation-update)
- [Sudan: UNHCR country overview](https://www.unhcr.org/where-we-work/countries/sudan)
- [Yemen: UNHCR overview](https://www.unhcr.org/yemen.html)
- [Syria: UNICEF appeal](https://www.unicef.org/appeals/syria)
- [Somalia: UNICEF September 2026 statement](https://www.unicef.org/somalia/press-releases/hunger-and-malnutrition-crises)
- [Pakistan: UNICEF September 2025 flood update](https://www.unicef.org/pakistan/documents/pakistan-floods-2025-update)
- [Uyghur context: OHCHR August 2022 assessment](https://www.ohchr.org/sites/default/files/documents/countries/2022-08-31/22-08-31-final-assesment.pdf)

The OHCHR context states the existence/date of its assessment; it does not make independent findings or imply a current donation route.

## J. Safety and dignity

Copy is context-first and voluntary. There are no shock images, pressure timers, donor rankings, reward language or generosity scores. The typographic place marker has no claim to be documentary evidence. Stage 8 imagery remains deferred; future illustrative media must be distinguished from real evidence. Human editors must assess dignity; schema checks alone cannot judge narrative tone or prove consent.

## K. Privacy and analytics

No Give analytics collection was added. No amounts, payment details, beneficiary private records, motivation, wealth or inferred religiosity enter profile state. Give services have no learning-state/storage dependencies and do not mutate progress. Only public project IDs are sent in the availability request, with credentials omitted. Standard server access logs may record that request; no custom event store or financial ledger exists. Saved causes were not added.

## L. Stage 8 visual hooks

`give-overview`, `give-story`, `give-impact`, `give-complete`, `give-place-gaza`, `give-place-sudan`, `give-place-yemen`, `give-place-syria`, `give-place-somalia`, `give-place-pakistan`, `give-place-uyghur`.

Unknown keys resolve to give-overview. give-complete is reserved and never rendered as donation success. No final Stage 8 art was integrated.

## M. Validation

Strict schemas; duplicate IDs; unknown partner/project/place/cause; inconsistent relationships; orphan evidence/story; missing evidence; stale/future dates; missing registration; revision mismatch; incomplete/expired reviews; suspended/rejected partners; inactive/paused/completed/closed projects; changed/missing/unsafe donation URLs; exact host checks; stale/expired links; unsupported impact or zakat claims; missing story sources/consent/rights. `giveEditorialQueue` supplies future editorial tooling with blockers and approaching partner review dates. It does not perform network discovery or activation.

## N. Tests

Full regression: **660 passed across 32 files**, including **62 new Stage 7 tests**. Categories cover places, context-only states, partners, project states, dates, allowlists, malformed metadata, impact evidence, story rights, external opening/cancel/offline/failure, public projections and stable visual hooks.

Commands: `npm test -- --maxWorkers=2 --hookTimeout=60000`, root lint/typecheck, mobile typecheck, Webpack production build, Expo iOS bundle export. All passed. An initial concurrent run hit a database setup timeout (645 passed, 15 not run); the isolated 15 database tests passed, followed by the complete 660-test run. No test was removed or skipped to obtain the result. Production build used the supported Webpack path due the previously documented local Turbopack environment restriction.

## O. Native QA

Device: existing isolated “Qalma Stage 4 QA”, iPhone 17 / iOS 26.0. Restarted Qalma to load the current Metro bundle. Observed:

- Give tab shows seven places, cause browsing, staged freshness and no active projects.
- Primary CTA opens Gaza context with date/source and no Donate CTA.
- Pending UNICEF project shows unavailable status, no donation action and no invented impact.
- Partner disclosure opens and closes; correctly shows review/registration incomplete.
- Evidence disclosure opens, shows publisher/date/role and readable supported-record title, then closes.
- Uyghur context has no project or donation action; family-support cause route opens with no invented opportunities.
- Large text (`accessibility-extra-large`) exposed an overly large heading. Give-specific heading base was adjusted while preserving OS scaling; screenshot confirmed the full “Family and community support” heading wraps readably. Restored original `large` size.
- Accessibility tree exposes headings, named buttons, disclosures and back actions. No meaning relies on images.

Limitations: Device Hub initially timed out and scroll operations intermittently reported `noWindowsAvailable`; direct route opening and accessible buttons allowed the above checks. Full VoiceOver audio/focus traversal, physical-device/Android matrix and native offline/browser-failure injection were not completed. There is no actually approved project, so positive native donation confirmation was not exercised; synthetic eligible/cancel/offline/browser-failure scenarios are tested only at service level. No fake verified record was shipped for a screenshot. Native QA is partial, not a claim of complete device coverage.

## P. Known limitations

Staged bundled data, no live feed or autonomous link crawler. Human charity/project review remains outstanding, so **zero live giving opportunities** are enabled. Remote endpoint must be deployed and `EXPO_PUBLIC_API_URL` configured before a future approved project's handoff can pass. Context browsing needs no API or credentials. External browser redirects after opening are controlled by the partner and cannot be guaranteed by Qalma; editorial checks must record canonical destinations/redirect behavior and disable changed links. A full authenticated editorial CMS, private review storage, automated rights auditing, payment confirmation and donation ledger are not included. No database migration or production payment/AI credential was introduced. Existing legacy web/v1 fundraising tools have not been migrated into this new review registry.

## Q. Significant files

- `packages/giving/maturity/{schema,policy,service,remote}.ts` and `data.json`
- `apps/mobile/src/app/(tabs)/give.tsx`
- `apps/mobile/src/app/give/[id].tsx`
- `apps/mobile/src/app/give/{place,cause}/[id].tsx`
- `apps/mobile/src/components/give-context.tsx`
- `src/app/api/v2/give/route.ts`
- `tests/give-maturity.test.ts`
- `docs/stage7-give/{DELIVERY,GOVERNANCE}.md`

## R. Repository

Repository: https://github.com/alinajat0-cloud/qalma
Branch: `codex/mobile-product-foundation`.
Starting HEAD: `e1a694ac89d6e9bd38efa30d6d9a4bba1972488a`.
The exact pushed delivery SHA is supplied in the final response after remote verification; a committed report cannot contain its own hash. No history was squashed.
