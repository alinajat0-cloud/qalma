# Stage 8 — visual integration and learning presentation

Delivery status: artwork integration and representative native smoke tests verified; remaining capability and QA limits are listed below. This report distinguishes implemented presentation, authored lesson coverage, and checks still outstanding. No curriculum, source approval, giving eligibility, memory scheduling or progression rules were changed.

## A. Asset ingestion
Approved source: `/Users/elinajat/Documents/Qalma_Graphics`. See ASSET-INVENTORY.md for the complete source-folder reconciliation and unexpected encodings. 116 files copied byte-for-byte into `apps/mobile/assets/approved`; original names, bytes and source paths retained. No image generation, recolouring, resizing, conversion or source deletion. Four reference JPEGs, one alternate milestone and one duplicate streak video were not registered.

## B. Registry
`packages/visuals/assets.json` records role, stable key, original path, actual format, dimensions, bytes and SHA-256. `mappings.json` explicitly maps canonical Subject IDs and existing Journey IDs. Components use role-specific helpers; only `sources.ts` knows Metro filenames. Release validation checks hashes, signatures, paths, roles, duplicate keys, invalid/duplicate mappings and unacknowledged missing core artwork. Owner-approved gaps resolve to native UI; no invented file entries or cross-role substitutions.

## C. Brand
New learners see the existing brand and supplied welcome video, with Begin and an account-information action. Video is muted, non-looping and limited by a device-local receipt; reduced motion, missing native support, loading/storage failure and playback failure use the static brand. Blur/background stops playback. Existing learners retain the previous destination logic. Account sign-in/cloud restore remains unavailable and is stated honestly.

## D. Subject covers
36 exact cover mappings; Tafsir and Hadith Sciences use native fallback. Learn's selected Domain and Subject detail use the covers. Planned Subjects remain unavailable for learning. No title matching occurs at runtime.

## E. Journey covers
22 approved images registered, three existing Journeys explicitly mapped: foundations → What Islam Is; hadith → Knowledge and Transmission; character → Character and Conduct. Schools has no exact approved image and uses native fallback. Today, Learn recommendation, Journey detail, Path entry and Library rows use these helpers. No new Journey is created by an image filename.

## F. Path
Existing Stage 3 Path nodes remain authoritative. Stage gateways/milestones, current/completed/locked/review markers, deterministic stage-ID decoration, and an end destination add hierarchy. Decoration is hidden from accessibility. Nodes retain state labels, lock descriptions and 76-point targets. Large text switches node/text layout to stacked. No visual branch creates a curriculum branch; destination art does not award completion.

## G. Streak
Real consecutive-learning days map to start (1), building (2–4), established (5–6), week (7–29), month (30–99), major (100+). Supplied MP4s remain MP4s. Each reached visual tier plays at most once per local receipt; persistent text remains visible during playback and is the static fallback. These describe learning consistency, never religious merit.

## H. Onboarding
Six onboarding step positions use the registry. Five supplied illustrations render unchanged; interactive-learning uses native fallback. Existing question values, recommendation logic and migration are unchanged.

## I. Completion
Artwork requires persisted completion. Existing completionTransitions determine Journey/Stage precedence; first/ordinary lesson follows. Local receipts suppress replay of special moments on revisit. Review has separate completion artwork. Major-learning-milestone is registered but reserved: no fabricated milestone rule was introduced.

## J. Badges
Review-ready on Today; concept-strengthened after actual reinforced review evidence; Journey-complete in completed Library rows (native fallback). Remaining supplied badges are registered but not gratuitously displayed. Source-grounded is not shown for draft lessons. Badge components do not award state.

## K. Tutor
Guide header uses core at rest, thinking during a request, and the exact Stage 6 response visualKey for explaining/source-context. Art is a compact anchor; contextual evidence and knowledge boundaries remain unchanged.

## L. Give
Exact Stage 7 place keys drive context art and place browsing. Uyghur uses native neutral context. Existing sources, dates, context-only messaging and absence of approved donation projects remain visible. give-complete is deliberately refused by the runtime lookup helper; opening an external page cannot imply a donation. Generic overview remains an acknowledged native fallback; story/impact assets remain available for appropriate project contexts.

## M. Native learning visuals
Renderer registry covers choice, comparison, matching, categorisation, diagram assignment, source matching, relationship, place relationships, ordering, sequence, source chain, reveal and short recall (existing text renderer). Optional validated author configuration enables timeline, story strip, source chain, concept map, labelled diagram, process and illustrated choice. SourcePage is a reusable abstract native primitive. No historical characters, dates, maps or facts are synthesized.

## N. Stage 1 compatibility
InteractionView retains parsing, evaluation, attempt counting, persistence, feedback and retry. Renderers only change response input/presentation. Matching uses tap-to-connect and the existing explicit Check action; it does not reveal correct pairs prematurely and erase struggle evidence. Ordering supports a bounded one-position drag, move buttons and adjustable accessibility actions; fixed items cannot move. Source chains retain the lesson-owned source context panel and its retrieval gating; no renderer bypasses that boundary. Relationship summaries show the learner's selected connections, not invented correct edges.

## O. Memory/review
Existing authored activity IDs, concept IDs, source/provenance, attempt counts and result signals flow unchanged. Review uses the same InteractionView. No new memory percentage, mastery calculation, scheduling input, completion write or learner migration was introduced.

## P. Motion
Existing native Entrance/AnimatedFill patterns remain: 220ms settle/reveal and 360ms progress. The drag handle settles over 220ms; reduced motion makes the settle immediate and disables the translated drag preview. No decorative loops. Video is gated and pauses on background/blur. Reduced motion keeps the same labelled controls and content.

## Q. Accessibility
Meaningful art receives labels; decorative Path environment is hidden. Native controls keep text labels, selected/disabled state and non-drag alternatives. Path uses large-text stacking; comparisons/timelines stack on narrow screens or enlarged text. Automated checks verify prompt/evidence preservation and reduced-motion duration. Native coverage is recorded below; these are not claims of exhaustive VoiceOver or physical-device QA.

## R. Performance
Approved assets total 75,794,208 bytes (72.28 MiB). All are packaged for offline use; only mounted image sources are decoded, and there is no bulk prefetch. The registry itself is metadata and static require functions. Native Image caching is used with reserved layout space and contain scaling. No separate persistent image cache or speculative prefetch system was added.

Largest: welcome intro 2,806,084 bytes; Journey destination 2,307,493; courtyard arch 2,275,563; major streak 1,945,336; well 1,850,834. Path assets total 23.76 MiB compressed, covers 25.96 MiB, streak video 5.46 MiB. A largest Path image would require about 6 MiB at full RGBA decode; actual memory depends on native downsampling/cache. This is an estimate, not a measured heap profile. Final iOS export: 3.9 MB Hermes entry plus packaged assets. No artwork compression was performed because original bytes are locked. Frame-time and low-memory physical-device measurements remain outstanding.

## S. Automated verification
741 tests across 33 files pass, including 81 Stage 8 tests and all prior Stage 1–7 suites. New tests cover registry hashes/roles/fallbacks/mappings, all 60 existing lesson/depth combinations, configuration compatibility, fixed ordering, selection, motion and absence of fabricated completion. Lint, root/mobile TypeScript, production webpack build and iOS export pass. These are service/configuration tests, not mounted React Native gesture tests.

## T. Native QA
Target: existing isolated Qalma Stage 4 QA, iPhone 17 / iOS 26.0. Native compilation initially succeeded but launch crashed: ExpoVideo's precompiled binary referenced a missing ExpoModulesCore symbol. The project now opts expo-video into source compilation through Expo Autolinking. Source rebuild succeeded and the installed app launched successfully. Expo CLI also failed its window-activation helper; simulator launch is handled directly without changing the app.

Observed on 1 November 2026: returning learner bypassed welcome and restored Today/lesson state; approved Journey cover rendered; Path scrolled through stages, review and locked markers to the destination; Foundation Isnad matching exercised incorrect → retry → correct → persisted first-lesson completion; Today changed to due Review and the real one-day streak; Learn showed Qur’an/Hadith covers and planned Tafsir/Hadith Sciences fallbacks; Library reflected the completed lesson and revisited it without resetting completion; Give Home exposed all place labels and no approved donation projects; Uyghur detail retained neutral fallback, source and context-only status; Guide core artwork and authored-only explanation were exercised.

Two native-only defects were fixed: the video framework mismatch above, and SDK 58's double-encoded local artwork paths. A narrowly scoped Metro middleware normalizes only local asset requests; HTTP verification returned the original 521,840-byte Journey image, and native rendering was confirmed. An accessibility-extra-large text check caught clipped fallback text; fallback containers now grow and wrap. Original simulator text size (`large`) was restored. Accessibility trees were inspected, but this is not a full VoiceOver gesture audit. Artwork backgrounds were preserved rather than treated as transparency.

## U. Known limitations
- Missing supplied artwork uses the owner-approved fallbacks listed in the inventory.
- Timeline/story/process presentation is optional capability validated with synthetic fixtures; existing curriculum does not yet author those configurations. Story supports paging/reorder, not a separate missing-scene assessment.
- Matching preserves explicit whole-activity evaluation rather than per-pair auto-lock. The latter needs evidence-aware interaction semantics before it can safely replace the existing Check flow.
- Place activities use labelled relationships, not fabricated geographic borders.
- No new cloud account restore, curriculum approvals, donation confirmation or AI capability.
- Android, physical-device frame/memory profiling and exhaustive accessibility remain unverified.
- Fresh-install welcome/video replay, every onboarding step, native Reduce Motion toggling, drag gesture execution, all Tutor visual states, all seven Give detail screens, and the full review completion loop were not exhaustively exercised in this pass.

## V. Significant files
`packages/visuals/{registry.ts,assets.json,mappings.json,learning.ts,configuration.ts,completion.ts}`; `scripts/check-visual-assets.ts`; `tests/visual-system.test.ts`; `apps/mobile/src/visuals/`; `apps/mobile/src/components/visual-learning/`; updated mobile surfaces, PathMap, InteractionView and Guide. Approved artwork lives in `apps/mobile/assets/approved/`.

## W. Repository
Repository: https://github.com/alinajat0-cloud/qalma
Branch: codex/mobile-product-foundation
The final response supplies the exact remotely verified pushed SHA. This report is included in that commit.
