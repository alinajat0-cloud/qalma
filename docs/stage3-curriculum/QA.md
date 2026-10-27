# Stage 3 verification — 27 October 2026

## Automated

- `npm run lint`: passed.
- `npm run typecheck`: passed (route generation and TypeScript).
- `npm --prefix apps/mobile run typecheck`: passed.
- `npm test`: **434 passed, 28 files**. 46 new tests: 43 curriculum tests and 3 interaction-target tests. The old sequential-lock assertion was updated to the requested guided-exploration behavior.
- Standalone `validateCurriculum`: `{ errors: [], warnings: [] }`.
- `git diff --check`: passed.
- Final `npx expo export --platform all --output-dir /tmp/qalma-stage3-release`: passed for iOS, Android and web.
- `npm run build -- --webpack`: passed (compiled, typechecked, generated 18 static pages).
- Default `npm run build` / Turbopack: blocked by local process/port EPERM, including the permission-elevated retry. Webpack was used as the documented build alternative; no project build configuration was changed.

Coverage: six-level ancestry, 38 subjects, all live mappings, aliases, release vs review, future draft exclusion, planned visibility, ordered lookup, duplicate IDs/order, reciprocal parents, missing IDs/concepts/prerequisites, exactly-one membership, concept/journey cycles, unavailable providers, empty releases, required/optional completion, decay independence, one-shot completion transitions, new learner, saved optional exploration, same/next stage, explicit next journey, soft review, hard blockers, readiness, unavailable active content, parent release, completed active content, optional journey/stage, label/depth stability, serialization, deterministic results, separate Review, primary-only memory evidence and broad-target warnings.

## Native observations (Device Hub / iPhone 17 / iOS 26.0)

Used the existing installed development binary with current Metro JavaScript. No native dependencies changed; no new Xcode compile is claimed.

1. Launched `com.anonymous.qalma` with existing local data. An in-progress Review remained available.
2. Returned from Review to Today. Accessibility tree showed `10 / 20 lessons along your path`, `Understanding Niyyah`, `A place to begin · Stage 2 of 3`, and `Oneness and intention`. Existing history remained intact.
3. Opened Path. It showed `Continue your current Stage.`, `Belief and belonging` complete, Niyyah current in `Oneness and intention`, and Ihsan available in `Excellence in practice`. No old array-order lock blocked exploration.
4. Opened Niyyah; progressed through opening, term, optional reflection, source context, and the authored matching interaction. Correct matching response enabled completion.
5. Completed Niyyah. Native completion screen showed `STAGE COMPLETE`, `Oneness and intention · 2 / 2`, `4 / 5 lessons · A place to begin`, and `YOUR NEXT STEP IS PREPARED: Understanding Ihsan`. This verifies actual lesson completion advancing to the next stage using the shared graph.

No fabricated screenshots or native results. Existing test learner gained the Niyyah completion during this smoke test. No state was reset or erased.

## Not exercised natively

Fresh onboarding; a full journey finish; optional authored branches; planned lesson launch attempts; full VoiceOver/large-type matrix; Android runtime; physical devices. Those curriculum scenarios are automated-test coverage only. Existing Stage 1/2 accessibility structure is unchanged. Device Hub showed an existing development warning indicator; no runtime error or crash occurred during this flow.
