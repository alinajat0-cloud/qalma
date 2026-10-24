# Qalma guided-learning iteration

Branch: `codex/mobile-product-foundation`. Starting commit: `1b5df98ed8b6b60bb18a406f68bbd03cc1811b5e`.

This is an implemented and simulator-tested product iteration, not a declaration of public beta readiness. The exact delivery commit is reported in the accompanying response; this report is included in that commit.

## What changed

| Area | Delivered |
| --- | --- |
| Path | Shared deterministic ordering, stable stages and prerequisites, actual completion, due reviews, saved-place precedence, optional exploration, and automatic continuation across Journeys. Today and Path use the same lesson-first daily policy; active lessons take precedence and the ritual stays finite. |
| Journey | Tactile current, available, completed, locked, review and milestone nodes. Real progress drives chapter completion. Variable-length final stages retain every lesson. |
| Visual system | Locked brand preserved; formal editorial type scale; four existing rights-documented museum images optimized for mobile; arched landmarks; word presentation and manuscript focus alongside the existing comparison, chain and timeline primitives. |
| Motion | Short entrances, progress fills, and press depth. Central Reduce Motion observer; no continuous animation or added animation library. Opacity/translation entrances use the native animation driver; width fill uses the JS driver. |
| Sound/haptics | Original quiet 350ms tone, sound off by default, separate persisted haptics preference, cooldown, no microphone or background-audio permissions. Correct answer, lesson start, completion/milestone and remembered-review feedback wired. Unlock/confirmation event contracts are prepared, not separately demonstrated effects. |
| Tutor | Actions filtered against attached authored content; four pilot why-it-matters additions; unavailable semantic actions hidden. No authentication or release-gate bypass. See the truth table below. |
| Sources | Source roles and purpose shown in the in-app source reader. Editorial explanation and source context remain distinct. Repetitive review warnings removed from the central lesson flow and retained in Sources & context. |
| Prophets | Planned hierarchy and Yusuf/Musa outlines, explicitly awaiting source and chronology review. No playable invented lessons, definitive chronology, or prophet depictions. |
| Give | Geography filters, in-app appeal stories, image/story schema, fresh organisation/owner/active/consent/rights checks, external checkout only after approval. Current appeals remain labelled editorial previews with checkout unavailable. |
| Accessibility | Scaling text, descriptive labels and node states, 52px primary controls, keyboard-aware Recall, reduced-motion handling, independent sensory controls. Full assistive-technology validation remains outstanding. |

## Native evidence

Captured from the installed iOS app on an iPhone 17 simulator running iOS 26.0; these are not browser mockups.

- [Today](screenshots/today.png)
- [Main Path](screenshots/path.png)
- [Completed lesson nodes](screenshots/completed-node.png)
- [Individual Journey](screenshots/journey-stage.png)
- [Maximum accessibility text size](screenshots/large-text-path.png)
- [Chapter milestone and current node](screenshots/stage-current-milestone.png)
- [Locked future node and short final stage](screenshots/locked-node.png)
- [Lesson](screenshots/lesson.png)
- [Visual comparison primitive](screenshots/visual-comparison.png)
- [Recall with the software keyboard](screenshots/recall-keyboard.png)
- [Completion and chapter milestone](screenshots/completion.png)
- [Source purpose](screenshots/source.png)
- [Give hub](screenshots/give-hub.png)
- [Give story](screenshots/give-story.png)

[Lesson transition recording](recordings/lesson-transition.mov) · [Chapter completion recording](recordings/chapter-completion.mov).

Completion was exercised through the actual UI: lesson → correct-answer check → written Recall → compare with reference → complete. The real local progress advanced from 7 to 8 lessons, the chapter completed, and the next lesson became current. The existing learner profile was retained. One additional lesson completion is now in that simulator's local history.

Final native captures verify the shortened path heading, native-driver entrances, completed nodes, the individual Journey and current milestone. Maximum accessibility text exposed narrow side-by-side labels; nodes now stack above full-width labels at larger font scales. This was rechecked at maximum text size with Reduce Motion enabled. Simulator text and motion preferences were restored afterward. A dedicated stage-unlock recording was not captured.

## Tutor truth table

See [TUTOR-TRUTH-TABLE.md](TUTOR-TRUTH-TABLE.md) for authored/semantic availability, grounding, hiding and release gates for each action.

Native smoke test confirmed the Foundations lesson exposed only useful “Why does this matter?” and “Go deeper” actions, both returning authored text. Absent example/alternate actions did not appear. Recall comparison remained available without a model. Live semantic evaluation is not claimed.

## Trust status

- **Source-grounded:** attached canonical sources constrain authored lessons and contextual help. This describes evidence connections, not certification.
- **Source metadata checked:** title/provider/link checks are distinct from validating every teaching claim.
- **Editorial review:** this iteration adds editorial presentation and explanation; it does not approve pending content.
- **Specialist review:** still pending where shown by the existing trust layer.
- **Scholar review:** no new scholar-reviewed claim is made.
- **Give:** official-page metadata is insufficient to verify a beneficiary story. Current previews have no newly approved photography, personal story or donation handoff.

## QA

| Check | Result |
| --- | --- |
| Repository lint, root TypeScript | Passed after final edits. |
| Mobile TypeScript | Passed after final edits. |
| Vitest, including Tutor tests | 314 tests passed across 24 files, including the daily-policy regression. |
| Expo Doctor | 20/20 checks passed. |
| iOS / Android / web exports | All three passed after final edits. |
| Native iOS compile | Build Succeeded, 0 errors, 1 warning. Expo's automatic window activation failed after successful installation; app was launched directly and tested. |
| Website/backend production build | Passed with supported `--webpack`. Default Turbopack build was blocked by this environment's worker-port restriction. |
| iPhone native flows | Saved-state restore, Path states, node launch, authored help, source reader, lesson, quiz, written Recall, comparison, completion, next chapter and Give story inspected. |
| Keyboard | Software keyboard and written Recall tested; comparison action remains available. |
| Reduce Motion / large text / VoiceOver | Maximum accessibility text and Reduce Motion manually tested through iOS Settings; path layout fixed and rechecked. Settings restored. VoiceOver was unavailable in this simulator and remains untested. |
| Physical iPhone / Android | Not tested. Haptic feel, audible tone quality, Android layouts and low-end performance remain unverified. |

No live donation was made. No provider credentials, payment configuration or production database changes were introduced.

## Performance

- Four 720px museum images plus the original tone total approximately 320KB on disk.
- Production export reported approximately 3.6MB iOS and 3.5MB Android Hermes bundles. These are absolute outputs, not measured increases from a baseline.
- Added Expo Audio and Haptics, plus explicit Expo Asset peer dependency. No 3D engine or animation framework.
- One Reduce Motion listener, one small audio player, no continuous loops, no frequent audio-status updates. Path views are bounded by the current 20-lesson curriculum.
- Memory, dropped frames, battery impact and cold-start regressions have not been profiled on hardware. For a much larger curriculum, render only the active chapter or use a virtualized list rather than expanding every node.

## Remaining blockers

**P0 for releasing the gated capabilities:** native authenticated Tutor capability and server release approval; editorial approval of any live Give campaign/story/rights. These remain safely disabled. They do not prevent reviewing the authored learning experience.

**P1 before public beta:** VoiceOver validation; physical iPhone and Android QA; specialist content review; approved Give imagery/stories and editorial workflow for their new verification fields. Test real partner handoff only after approval. The richer history/map/story-sequence primitives and broader authored depth are not all implemented; only supported pilot material was expanded.

**P2:** reviewed Prophets/civilisation curricula; richer concept relationships, additional stage-specific artwork and optional achievement presentation; performance profiling at curriculum scale. Reminders, billing and new external AI architecture were not added.
