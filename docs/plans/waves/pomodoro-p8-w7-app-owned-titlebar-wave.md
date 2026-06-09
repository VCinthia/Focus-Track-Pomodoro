# Wave P8-W7 - App-Owned Titlebar

Date: 2026-06-08
Status: Verified
Wave ID: `P8-W7`
Source Phase: `P8`
Source Phase Plan: `docs/plans/pomodoro-p8-figma-guided-redesign-plan.md`
Base Branch: `codex/p8-w6-interlude-duration`
Branch: `codex/p8-w7-app-owned-titlebar`

## Goal

Replace the native Tauri frame with a Figma-aligned app-owned titlebar that uses the shortened `✨ Focus Track` label and local graphic-piece `-` and `x` buttons.

## Inputs

- User-updated sources:
  - `resources/figma/piezas graficas.docx`
  - `resources/figma/piezas graficas.pdf`
- `piezas graficas.docx` contains embedded PNGs for the new titlebar:
  - `image2.png`: full reference strip with `✨ Focus Track`, `Finalize session`, `-` and `x`.
  - `image17.png`: minimize button.
  - `image19.png`: close button.
- Existing P8-W5 analysis concluded the change was feasible if a future wave recreated close, minimize, drag region and smoke coverage.

## Scope

- Set the main Tauri window to `decorations: false`.
- Add app-owned titlebar controls in React:
  - title `✨ Focus Track`
  - `Finalize session`
  - `-` minimize
  - `x` close
- Derive local runtime assets from the updated DOCX into `resources/figma-assets/`.
- Wire `-` to `getCurrentWindow().minimize()`.
- Wire title drag region to `getCurrentWindow().startDragging()`.
- Wire `x` through the existing safe close path that persists active session state and fades audio before `exit_app`.
- Add explicit Tauri permissions for minimize and start-dragging.
- Update planning, app, readiness, Figma flow, PRD and ADR documentation.

## Out Of Scope

- Versioning the source DOCX/PDF files.
- Changing the widget size from `300 x 400`.
- Adding maximize, resize, menus, tray, updater or remote runtime content.
- Reworking session flow, audio durations or Figma frame art beyond the titlebar controls.

## Polish Follow-Up

- Keep `✨ Focus Track` as the app name in the titlebar, with slightly stronger size/weight and optical vertical alignment.
- Center `Finalize session` text in the app-owned titlebar control.
- Use `Starting . . 🎐` on the start frame.
- Use the same `Focus mode begins in 3... 2... 1` transition screen for all focus selections.
- Update the footer to `Cinthia Romina Vota - 2026`.
- Balance `Starting` and `GoodBye` image, label and footer spacing inside the fixed `300 x 400` viewport.

## Checklist

- [x] W8.8.1 Create P8-W7 branch and wave plan.
- [x] W8.8.2 Extract app-owned titlebar control assets from `piezas graficas.docx`.
- [x] W8.8.3 Disable native window decorations.
- [x] W8.8.4 Implement titlebar close, minimize and drag behavior.
- [x] W8.8.5 Add explicit Tauri capability permissions.
- [x] W8.8.6 Add focused tests for titlebar render contract.
- [x] W8.8.7 Verify tests, build, visual smoke and Tauri release build.
- [x] W8.8.8 Update evidence and final status.

## Acceptance Criteria

- The app window is frameless and keeps the fixed `300 x 400` footprint.
- The top bar displays `✨ Focus Track` with enough room for `Finalize session`, `-` and `x`.
- `-` minimizes without pausing the session or audio.
- `x` uses the existing safe close flow: active sessions are persisted as interrupted, audio fades out and no residual `widget-pomodoro` process remains.
- The title area is draggable in Tauri runtime.
- Buttons have accessible labels.
- Runtime assets are local; no DOCX/PDF source file is committed.
- Capabilities stay minimal and explicit.

## Verification

```powershell
npm test
npm run build
rg -n "Focus Track|icon-window-minimize|icon-window-close|decorations|allow-minimize|allow-start-dragging" src src-tauri docs
rg -n "https://|http://" src src-tauri --glob "!src-tauri/Cargo.lock"
rg -n "capabilities|permissions|scope|fs:" src-tauri
npm run tauri build
```

Smoke coverage:

- Browser/CDP `300 x 400`: titlebar visible, no native-frame substitute text overflow, selector visible, focus 15 visible, no overflow.
- Tauri desktop: frameless window opens, `-` minimizes, `x` closes through the safe close path, and no residual `widget-pomodoro` process remains.

## Parent Plan Sync

- [x] Update `docs/plans/pomodoro-p8-figma-guided-redesign-plan.md`.
- [x] Update `docs/plans/pomodoro-master-plan.md`.
- [x] Update PRD, ADRs, app docs, Figma flow and readiness.

## Evidence

- `npm test`: passed, 14 test files and 58 tests.
- `npm run build`: passed.
- Contract grep confirmed `Focus Track`, window control icons, `decorations`, `allow-minimize` and `allow-start-dragging` across `src`, `src-tauri` and `docs`.
- URL grep outside `src-tauri/Cargo.lock` only reports the existing Tauri schema URL and localhost `devUrl`.
- Capability grep reports the explicit window permissions in `src-tauri/capabilities/default.json`; no filesystem scope was added.
- Browser/CDP smoke at `300 x 400`: selector and focus 15 rendered with `✨ Focus Track`, `Finalize session`, `Minimize app`, `Close app`, no `Single Focus Track` text and no horizontal/vertical overflow.
- `npm run tauri build`: passed after closing an already-running release exe that had locked `widget-pomodoro.exe`; regenerated release exe, MSI and NSIS.
- Release desktop smoke: app opened with app-owned titlebar, `-` minimized, `x` closed, and no residual `widget-pomodoro` process remained.
- Polish verification: `npm run build` passed; Browser/CDP at `300 x 400` measured `Starting` and `GoodBye` with image height `244px`, `16px` image-label gap, `16px` label-footer gap and no overflow.
- 2026-06-09 recheck: `npm test`, `npm run build` and `npm run tauri build` passed on `1a60995`; release exe screenshot confirmed `✨ Focus Track` and `Cinthia Romina Vota - 2026`, and desktop close via app-owned `x` left no residual process.
