# Stage 4 verification — 28 October 2026

## Automated checks

- `npm test -- --maxWorkers=2`: **29 test files, 486 tests passed**, including 52 Stage 4 product tests. No tests skipped in this final run.
- `npm run lint`: passed.
- Root `npm run typecheck`: passed.
- `npm run typecheck` in `apps/mobile`: passed.
- Production website build using `npm run build -- --webpack`: passed, including the final repeat after preference hardening (18 static pages generated).
- Expo export for iOS, Android and web: passed to `/tmp/qalma-stage4-export`. Export is bundle validation, not a native Android test.
- `git diff --check`: passed.

Coverage includes onboarding defaults, explicit depth overrides, canonical interests, legacy migration, malformed preferences, all Today states, real completion transitions, exploration versus primary-path selection, planned/unavailable content, required prerequisites, Library ownership/filtering, bounded Review, completed-lesson cursor preservation, and analytics payload restrictions. Existing Stage 1/2/3 regression tests remain included.

An earlier concurrent run hit the existing database fixture's 10-second startup timeout during heavy simulator activity. The complete suite passed with two workers; no timeout or assertion was weakened. A root `typecheck:mobile` invocation was unavailable; the actual mobile package's `typecheck` script was then run successfully.

## Native flows actually observed

Device: isolated **Qalma Stage 4 QA**, iPhone 17, iOS 26.0. Existing installed development binary served the current JavaScript through Metro; this is not a claim of a new native release build.

1. Fresh launch displayed the new introductory flow; all five introduction panels were traversed.
2. Personal preferences kept the starting action disabled before adult-beta confirmation.
3. Selecting comfortable experience proposed Comfortable depth; explicitly choosing Foundation overrode it.
4. Revelation & Scripture interest produced the real Following the thread recommendation with Foundation depth.
5. Today displayed its actual next lesson and one primary Start action.
6. Starting opened the real Hadith lesson, step 1 of 10. Leaving returned to Today with a Continue lesson action.
7. Learn showed eight domains; Revelation & Scripture exposed its canonical subjects and accurate available/planned states.
8. Qur'an's planned subject page displayed a coming-soon explanation without a Start button.
9. Hadith opened its real subject summary and Following the thread Journey.
10. Library's In progress section showed the unfinished Hadith lesson and Continue action.
11. Terminating and relaunching the app returned to Today with the unfinished lesson preserved and did not replay onboarding.

## Native limitations

Device Hub initially timed out, recovered after unlocking, and allowed the above checks. During the final returning-learner check it again returned accessibility timeout `-10005` and then an incomplete tree. The existing learner simulator launched successfully, but its migration, due-Review CTA and completed-lesson revisit were **not verified interactively in this Stage 4 pass**. These behaviors have automated coverage; that is not substituted for native evidence. Existing learner data was not reset.

Full VoiceOver traversal, large-font and Reduce Motion matrices, physical-device testing and Android runtime testing remain unverified. No claim of complete accessibility certification or store readiness is made.

## Content/release limits

Existing beta lessons retain draft status and await specialist review. Thirty-four subjects remain planned metadata. No new religious lessons, external AI integration, payment configuration or production database changes were introduced.
