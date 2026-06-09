# Wave P8-W5 - Figma Fidelity And Flow Polish

Date: 2026-06-08
Status: Verified
Wave ID: `P8-W5`
Source Phase: `P8`
Base Branch: `codex/p8-w4-pdf-faithful-ui-fix`
Branch: `codex/p8-w5-figma-flow-polish`

## Goal

Pulir divergencias visuales y de flujo detectadas despues de `P8-W4`, manteniendo la UI alineada a los PDFs Figma locales y usando las piezas graficas nuevas solo como fuentes visuales o assets derivados.

## Inputs

- Canonical frame PDFs: `resources/figma/*.pdf`.
- Additional graphic pieces:
  - `resources/figma/piezas graficas.docx`
  - `resources/figma/piezas graficas.pdf`
- Read-only Figma link provided for context. The implementation remains based on local files so runtime stays offline and reproducible.

## Graphic Source Analysis

- `piezas graficas.docx` contains named embedded PNG files under `word/media/`, including frame hero images, circular controls, time buttons and message strips.
- `piezas graficas.pdf` is useful for visual review, but it is a five-page document where images are embedded by page rather than exposed as stable named assets.
- For this wave, the DOCX is the better extraction source because it preserves discrete PNG pieces with direct dimensions.
- Recommended future source format: export individual PNG or SVG assets from Figma with stable semantic names, target dimensions and transparent backgrounds where appropriate. That would avoid relying on Word/PDF package internals.

## Scope

- Keep `resources/figma/piezas graficas.docx` and `resources/figma/piezas graficas.pdf` untracked source references.
- Add derived runtime assets only under `resources/figma-assets/`.
- Show the start frame for approximately two seconds before the selector.
- Give focus transition screens enough time to play the interlude before starting the selected focus.
- Return to the complete selector after a rest completes or is skipped.
- Keep all selector options `15`, `30` and `45` available whenever selection is shown.
- Refresh focus hero crops and use graphic-piece circular icons for back, play/pause and stop.
- Increase footer legibility and round the `Finalize session` control.
- Show the completed frame for approximately three seconds after `45`, then return to selector.
- Change goodbye copy to `GoodBye 🎐`.
- Document native frame vs own frame feasibility without implementing the frame replacement.

## Native Frame Analysis

Hiding the native Tauri frame and using `✨ Single Focus Track` as an app-owned title bar is feasible in a future wave, but it is not implemented here.

Pros:

- Better visual fidelity because the app can own the whole `300 x 400` composition.
- The title bar can match Figma exactly.
- Close and minimize buttons can be styled from the same graphic source.

Cons:

- The app must recreate close, minimize, drag region and keyboard/window accessibility behavior.
- It increases risk around native close persistence, audio fade-out and residual process checks.
- It requires extra smoke coverage for dragging, minimize, close and focus states.

Future implementation should recreate app-owned `x` close and `-` minimize controls, preserve close-request persistence and verify no residual `widget-pomodoro` process.

P8-W7 implements this follow-up with a shortened `✨ Focus Track` titlebar and graphic-piece `-`/`x` controls.

## Implementation Notes

- The normal post-rest pattern is now:
  - `15 -> rest -> selector`
  - `30 -> rest -> selector`
  - `45 -> completed -> selector`
- Starting a new focus from the selector still uses the interlude transition screen.
- `Next` from rest now skips the rest and returns to selector rather than forcing the next focus duration.
- The completed screen persists the `45` focus result before returning to selector.

## Verification

- `npm test`
- `npm run build`
- Browser smoke at `300 x 400` covering:
  - start/welcome visible for approximately two seconds
  - selector
  - focus 15
  - rest
  - return to complete selector
  - focus 45 completed, wait approximately three seconds, selector
  - finalize session, goodbye with `🎐`
- `npm run tauri build` because assets changed.

## Evidence

- `npm test`: passed, 12 test files and 54 tests.
- `npm run build`: passed.
- Browser timing smoke at `300 x 400`: start remains visible through approximately 1.5 seconds and selector is visible after approximately 2.3 seconds.
- Visual smoke at `300 x 400`: selector, focus 15, rest after 15, full selector after rest, focus 45, completed after 45, selector after completed and finalize-to-goodbye rendered with no document/body overflow.
- Play/pause icon smoke: primary icon changes `icon-play.png -> icon-pause.png -> icon-play.png` while labels remain `Pause` and `Resume`.
- `npm run tauri build`: passed and regenerated release exe, MSI and NSIS.
