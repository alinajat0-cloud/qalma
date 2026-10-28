# Stage 5 — Trust, provenance and publishing

## A. Trust architecture

Content has independent editorial (`draft`, `source_grounded`, `editorial_reviewed`, `specialist_reviewed`) and release (`planned`, `internal`, `beta`, `released`, `retired`) states. Authored content, attached sources, verified claim coverage, editorial review and specialist review are separate facts. Curriculum structural visibility remains in the graph; access comes from the publishing policy, never from the graph's legacy editorial label.

`governance/schema.ts` defines content, sources, claims/evidence/locators, perspectives, disagreements, issues, reviewers, versioned reviews, snapshots, publications and audit records. `policy.ts` holds deterministic publishing and access decisions. `service.ts` exposes indexed queries and pure editorial transactions; it is internal tooling, not an AI tool or public mutation endpoint.

## B. Current beta migration

The former hard-coded `betaLessonIds` set and its UI/recommendation arguments have been removed. The exact 20 existing lesson IDs now each have an explicit `draft`/`beta` content record, a versioned authored-content/source snapshot, a beta publication record, and an audit entry. Approval refers to the owner's explicit Stage 5 migration instruction. Its timestamp records this migration, not an invented earlier scholarly approval. Future lessons receive no automatic beta permission.

All 20 remain playable in beta. None qualify for production access or are represented as specialist reviewed. Learner preferences, completion, memory and Review storage were not reset or migrated by this content-side change.

## C. Source registry

The governance ledger retains existing source IDs, title, author, publisher, URL and existing provenance notes. It adds contextual source types and lifecycle states (active, unavailable, superseded, disputed, deprecated). No universal reliability score is projected. Legacy raw reference metadata remains available to existing web/reference screens; governance is the authority for new publication decisions. Existing metadata checks are not reinterpreted as claim verification.

## D. Claim provenance

Meaningful claims bind a lesson/material version and stable claim key to concepts and evidence. Each evidence relationship records its source role, locator and context. The four pilots are Foundations/Niyyah, Hadith/Isnad, Fiqh and Spirituality/Sabr. Their existing glossary definitions are preserved verbatim and mapped to their existing contextual references. Qur'an 33:35 and Bukhari 1 retain canonical locators. No translations, page numbers, grading decisions or source excerpts were invented.

These pilots demonstrate the complete relationship shape, **not completed human provenance verification**. They remain partial/draft; remaining claims and the precise support for qualifications are explicit editorial gaps. The other 16 lessons have baseline source/publication metadata with claim inventory pending. Automated structure cannot establish the truth or completeness of an authored claim inventory.

## E. Perspectives and disagreement

The schema supports madhhabs, theological schools, scholarly positions and historical interpretations; claims can be educational, school-specific, majority/minority, disputed or interpretive. Structured disagreements have sourced positions and optional learner notes. Broken perspective/position/source references and critical unresolved disagreement block production.

Existing Madhhab/Fiqh contextual disagreement wording is preserved. No actual school-by-school ruling comparison has been invented. Synthetic multi-position fixtures prove the infrastructure only and exist exclusively in tests.

## F. Editorial review

Forward editorial transitions cannot skip stages. Source-grounded requires complete required-claim coverage, verified claim status, valid sources and no major/blocking unresolved issues. Editorial-reviewed requires a current editorial full-lesson approval. Backward transitions remain possible. Universal-language warnings flag phrases for editors without changing prose or claiming that detection proves overclaiming.

## G. Specialist review

Records bind reviewer reference, role, scope, outcome, issues and date to a material version. Required specialist scopes must be covered by valid current approvals. Changes-required/rejected records, unresolved review issues and old material-version approvals prevent release. Optional age limits require an explicit clock and apply to sensitive content rather than universally expiring scholarship.

Material revisions reset review eligibility and claim verification, preserve historical snapshots, and return the new version to internal status. Non-material revisions retain the material-version association but still require explicit republication. No real specialist records were created.

## H. Publishing policy

Beta requires an explicit human publication record, valid placement/snapshot, enabled beta policy and no unresolved blocking issue. Draft provenance gaps do not remove the owner's migrated beta permission.

Normal release additionally requires structurally valid trust data, complete claim provenance, active sources, editorial approval, configured specialist scopes, current snapshots, and no critical disagreement or blocking issues. Default scopes cover educational/conceptual full-lesson review, historical review and legal accuracy; finance adds finance plus legal expertise. Publication does not follow automatically from review.

Retired content cannot be recommended or started. Historical revisit is an explicit policy option, disabled by default. Retirement and revision operations never receive or mutate learner state.

## I. Explainable blockers

Decisions return `eligible` and structured blockers with content/reference IDs. Codes include missing content, malformed trust data, duplicate IDs, invalid curriculum reference/release transition, beta disabled, incomplete claim coverage, missing required claim, invalid claim reference, missing claim sources, claim verification required, missing/retired source, missing Qur'an/Hadith locator, missing perspective/disagreement, invalid disagreement sources, critical disagreement, open blocking issue, editorial review/status required, specialist review required, material-version review outdated, changes required, review clock/freshness required, versioned snapshot required and claim/source/perspective/disagreement snapshot mismatches.

## J. Product integration

Today, Learn, Path, lesson entry and new Review activities consume the same generated access decision. Library keeps owned rows even when content becomes inaccessible and includes current trust labels. Lesson context displays a simple Beta lesson label and pending specialist review. Source detail can explain a pilot claim's relationship, role and locator while clearly marking verification pending.

Interaction activities carry lesson/version, claim IDs, original source IDs and coverage state. Review persists this metadata with the authored activity. Older saved activities remain schema-compatible. A saved review whose lesson is withdrawn or whose recorded version differs is paused rather than silently serving changed material or deleting results. An editorial/user-controlled way to replace such a paused session is a later workflow; this pass does not discard it.

## K. Tutor boundary

`getPermittedKnowledgeContext` returns relevant concept claims only when the current accessible lesson passes complete source-grounded provenance checks. The response includes narrowly projected evidence/perspective context, never internal reviewer notes. Personal-ruling requests and unrelated concepts return no knowledge. Every current draft beta lesson returns an empty permitted context. No LLM, semantic Tutor or autonomous publishing route was added or enabled.

## L. Migration and persistence

`baseline.json` is the checked-in editorial ledger with immutable historical snapshots. Transactions return new validated data; future authenticated editorial tooling must persist it and establish the actor's identity. A caller-supplied `human: true` is an explicit contract, **not authentication**; no public endpoint accepts it. Git is the current persistence/audit mechanism. No production database mutation or new hosted CMS was introduced.

The generated `publication-projection.json` contains only learner-safe summaries, source relationships, claim references and access decisions. Internal reviewer IDs, notes, issues, audit entries and publication actor details do not enter the mobile dependency graph. `trust:project` regenerates after editorial ledger changes; `trust:check` rejects drift. Production build runs that check first. Authored lesson changes also require a matching version snapshot.

## M. Validation

`validateTrust` is separate from curriculum validation. It checks schema/locator shapes, duplicate IDs, orphan claims, missing source/perspective/disagreement links, review identity/version/issue references, publication snapshot/review/supersession references, curriculum placement and production eligibility. Draft provenance gaps are explicit warnings. Production checks compare claim/source/perspective/disagreement snapshots with current metadata.

Locator validation checks structural ranges and paired surah/ayah fields; it does not verify source text or every edition-specific numbering convention. Editors remain responsible for source fidelity and coverage.

## N–O. Tests and native QA

See `QA.md` for exact final results and native limitations. Synthetic approvals and disagreements in tests do not enter the content ledger. No export or typecheck is described as a native interaction test.

## P. Known limitations

- All lessons remain draft beta; none are production eligible or specialist reviewed.
- Four pilot mappings remain partial until human source verification; other claim inventories are pending.
- Existing legal context is preserved without inventing detailed school positions.
- Internal transactions are pure APIs, not an authenticated CMS or hosted editor workflow.
- Reviewer qualifications are recorded metadata; external credential verification is not implemented.
- Publication decisions ship with the app projection; an offline installation does not receive instant remote revocation. A new bundle is required.
- Saved outdated Review sessions are paused with results preserved; replacing them is not automated.
- Final visuals, external Tutor, new religious content, payments and reviewer portals remain out of scope.

## Q. Significant files

- `packages/learning/governance/{schema,policy,service,revisions,validate}.ts`: internal typed trust and publishing system.
- `governance/baseline.json`: migrated content, sources, claims, issues and snapshots.
- `governance/{public.ts,publication-projection.json}`: safe mobile data boundary.
- `scripts/build-trust-projection.ts`: validation, authored snapshot consistency and projection generation/checking.
- Curriculum graph, recommendation, Path and product selectors: replace temporary allowlist access.
- Interaction planning/schema and Review catalog: preserve provenance and respect availability.
- Mobile lesson/source context, Review and Library: functional trust hooks.
- `tests/trust-governance.test.ts`: publishing, provenance, privacy, versioning and product regression coverage.

## R. Repository

Repository: https://github.com/alinajat0-cloud/qalma

Branch: `codex/mobile-product-foundation`. The final delivery message records the pushed SHA after remote verification.
