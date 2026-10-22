# Locked Qalma brand asset

The official logo supplied by the user is the sole source of artwork. `qalma-original.png` is a byte-for-byte copy of the supplied screenshot. The source is 1136 × 260 pixels.

All derived assets are rectangular pixel crops of that screenshot:

- `qalma-wordmark.png`: (74, 61) to (446, 185), the horizontal emerald/ivory wordmark.
- `qalma-icon.png`: (66, 61) to (190, 185), the standalone icon from the same variant.
- `qalma-share.png`: (0, 5) to (501, 255), the complete horizontal brand panel.

`/favicon-32.png`, `/apple-touch-icon.png`, `qalma-app-192.png`, and `qalma-app-512.png` are standard Lanczos resizes of the standalone crop. No tracing, redrawing, generated graphics, recolouring, background removal, or replacement typography was applied. Preserve the original background because it is part of the supplied raster artwork. Use the native proportions, without CSS filters, stretching, or decorative repetition.

Locked interface colours: emerald #0F4D3C, charcoal #1F1F1D, ivory #F7F3E9, gold #C9A96B. Secondary surfaces and text tones derive from these variables; semantic error text remains distinct for accessibility.

A future original SVG or transparent PNG can replace the screenshot crops only when supplied/approved by the brand owner.

## Community preview update (6 October 2026)

The owner’s new brief explicitly approves transparent light/dark variants for website integration. The immutable PNG source and app icons remain unchanged. `qalma-wordmark-{light,dark}.svg` and `qalma-icon-{light,dark}.svg` embed the original cropped PNG bytes and extract their foreground using an SVG alpha mask. No glyphs were traced, generated, replaced, or redrawn. Their transparent area shows the surrounding interface; the foreground uses approved ivory or emerald. These are raster-backed SVGs, not original vector masters. `Brand`/`BrandAsset` now use these variants throughout the website; the enclosed raster versions remain for favicon/app/share metadata. This newer owner-approved treatment supersedes the earlier requirement to preserve the raster background on website surfaces.

## Native transparent wordmark (22 October 2026)

`apps/mobile/assets/qalma-wordmark-transparent.png` is a direct PNG render of the approved `qalma-wordmark-dark.svg` mask at its original 372 × 124 dimensions. No geometry or typography changed. It replaces the opaque crop in native interface headers; immutable original artwork and app icon remain unchanged.
