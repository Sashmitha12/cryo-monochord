# Changelog

## [1.1.0] - 2026-12-05

### Added
- Vector `cryo-icon.svg` favicon, SEO metadata, and GitHub Pages canonical link (`https://sashmitha12.github.io/cryo-monochord/`).
- BFS-verified `parMoves` metadata for all 20 phases with 1–3 star ratings (`getStarRating`) and persistent best-move records (`cryo_monochord_records_v1`).
- Harmonic interval readout (`Unison`, `Octave`, `Perfect Fifth`, `Perfect Fourth`, etc.) in lane ratio chips.
- URL `?phase=N` deep linking with `history.replaceState` synchronization.
- Sector I–IV filter tabs and `Reset Progress` control in the 20-Phase Selector Drawer.
- Keyboard shortcuts `H` (hint toast) and `N` (next phase), plus `playLaneLocked()` chime and volume scaling in `src/audio.js`.
- Touch swipe and pointer-capture support on canvas lanes, `:focus-visible` accessibility rings, and `prefers-reduced-motion` support.
- Expanded unit tests, par/barrier verification, `tests/verify-assets.js`, `package.json`, and GitHub Actions CI workflow.
