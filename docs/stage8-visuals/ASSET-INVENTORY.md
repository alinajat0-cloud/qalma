# Approved source inventory — Stage 8

Authoritative source, confirmed by owner: `/Users/elinajat/Documents/Qalma_Graphics`.
122 files: 107 named PNG, 11 MP4, 4 JPG. 116 imported files total 75,794,208 bytes, copied byte-for-byte. Full original relative path, detected format, dimensions, size and SHA-256 are recorded in `packages/visuals/assets.json`. No source file was renamed or modified. App-owned folder names are explicitly mapped; original filenames are retained, including spaces and apostrophes.

Unexpected source structure: `asset-priority-list/subject covers`, `asset-priority-list/journey covers`, `asset-priority-list/pathway map assets`, `asset-priority-list/streak assets`, `asset-priority-list/onbourding illustration`; top-level `give-assets:`, `tutor-assets:`, `icons-and-badges:`, `completion-and-rewards:`; welcome video in `onboarding-illustrations welcome animation`. These map to the corresponding app asset roles; source directories remain untouched.

93 of the 107 `.png` filenames actually contain JPEG data. Their bytes and filenames are preserved, with the actual format recorded. 14 are actual PNGs. No background removal, recolouring, cropping, compression or redraw was performed. JPEG white backgrounds are part of the supplied image and will not be represented as transparency.

Excluded from runtime registry: four generically named JPG reference exports, `Create_month_milestone_asset_20261025234113.mp4` (alternate), and the extra `streak-established.mp4` in pathway assets (the streak-folder version is authoritative). No files were deleted from the source library.

Missing: give-overview, give-place-uyghur, stage-gateway, journey-complete-badge, onboarding-interactive-learning, Tafsir subject cover and Hadith Sciences subject cover. Owner explicitly approved native fallbacks for these gaps. Do not block release solely on these acknowledged gaps; missing registered files, corrupted bytes, wrong roles and unacknowledged critical omissions still fail validation.

Streak files are videos, not PNGs. Preserve and use supported video playback with Reduce Motion/static native fallback. Do not generate replacement posters. `small-bridge` and `courtyard-fountain` are supplied as videos; decorative video loops are not required and will not autoplay across the Path.

`lesson-visuals` is intentionally exception-only. No image-per-lesson requirement exists. Native authored-data renderers carry learning visuals. Approved cover filenames do not create Journeys or lessons: all 22 covers may be registered, but only explicit existing Journey IDs can resolve them. Live `schools` has no exact supplied Journey cover and uses a native fallback. Subject and Journey names/availability are not changed to fit artwork.
