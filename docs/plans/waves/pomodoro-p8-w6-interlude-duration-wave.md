# Wave P8-W6 - Interlude Duration Sync

Date: 2026-06-08
Status: Verified
Wave ID: `P8-W6`
Source Phase: `P8`
Base Branch: `codex/p8-w5-figma-flow-polish`
Branch: `codex/p8-w6-interlude-duration`

## Goal

Sincronizar el interlude local de transicion con su duracion real de 7 segundos y actualizar el contrato de uso/documentacion para que las transiciones de foco no lo corten prematuramente.

## Inputs

- Requested audio source: YouTube video `3jS7L5cW_bA`, segment `0:00` through `0:07`.
- Target asset: `resources/pomodoro-session-audios/interlude session.mp3`.
- Existing transition behavior: focus transition auto-start waits approximately 3 seconds before starting active focus audio.
- Existing P8-W5 behavior to preserve: app start approximately 2 seconds, break transition fast, completed screen approximately 3 seconds, selector-free flow after rest.

## Design Review

- The wave is valid because the current focus transition delay is shorter than the requested interlude asset and can cut the transition audio before users hear the intended cue.
- The file scope is reviewable: one audio asset, one small timing contract, focused tests and docs.
- The implementation keeps runtime offline because the YouTube source is used only to prepare a local repository asset; the app still loads `resources/` through Vite.
- The branch should continue the recent `codex/p8-wN-*` naming sequence and use `codex/p8-w6-interlude-duration`.
- Break transitions should not adopt the 7 second delay because they are UI-only transitions into rest and P8-W5 intentionally kept them fast.
- No Tauri capability or filesystem scope change is needed.

## Scope

- Replace `resources/pomodoro-session-audios/interlude session.mp3` with a local MP3 clipped from `0:00` to `0:07`.
- Declare the verified interlude duration as app-owned session metadata.
- Make focus transition timing derive from the verified interlude duration.
- Add focused tests for the interlude duration and transition timing contract.
- Update PRD, app documentation, Figma flow documentation, readiness, master and P8 phase plan references.

## Out Of Scope

- Changing focus, break or completed-session audio tracks.
- Changing the visual frame artwork or Figma-derived assets.
- Loading YouTube or any remote asset at runtime.
- Changing Tauri capabilities, permissions, scopes, updater or CSP.

## Checklist

- [x] W8.7.1 Replace interlude MP3 with the requested 7 second local clip.
- [x] W8.7.2 Add a verified interlude duration contract.
- [x] W8.7.3 Make focus transitions wait for the verified interlude duration.
- [x] W8.7.4 Preserve start, break and completed delays from P8-W5.
- [x] W8.7.5 Update tests and documentation.
- [x] W8.7.6 Verify build and focused/runtime safety checks.

## Acceptance Criteria

- `interlude session.mp3` is a local MP3 whose playback reaches approximately 7 seconds.
- Focus transition screens wait 7 seconds before starting the selected focus audio.
- Break transitions remain fast and completed screen auto-return remains approximately 3 seconds.
- Documentation states that the transition interlude is local, verified at 7 seconds and not loaded remotely at runtime.
- No Tauri capability, permission, filesystem scope or remote runtime dependency is introduced.

## Verification

```powershell
npm test
npm run build
rg -n "verifiedInterludeDuration|focusTransitionDurationMs|interlude session|7 seconds|0:07" src docs
if (rg -n "youtube|iframe|cdn|script src|telemetry|updater" src src-tauri) { throw "Unexpected remote runtime reference." }
rg -n "https://|http://" src src-tauri --glob "!src-tauri/Cargo.lock"
```

Audio evidence:

```powershell
ffmpeg -hide_banner -i "resources/pomodoro-session-audios/interlude session.mp3" -f null NUL
```

## Parent Plan Sync

- [x] Update `docs/plans/pomodoro-p8-figma-guided-redesign-plan.md`.
- [x] Update `docs/plans/pomodoro-master-plan.md`.
- [x] Update product/readiness docs with evidence.

## Evidence

- `ffmpeg -hide_banner -i "resources/pomodoro-session-audios/interlude session.mp3" -f null NUL`: `Duration: 00:00:07.03`, playback reached `time=00:00:07.00`.
- `npm test`: passed, 13 test files and 56 tests.
- `npm run build`: passed.
- Contract grep confirmed `verifiedInterludeDuration`, `focusTransitionDurationMs`, `interlude session`, `7 seconds` and `0:07` across `src` and `docs`.
- Runtime safety grep found no `youtube`, `iframe`, `cdn`, `script src`, `telemetry` or `updater` references in `src` or `src-tauri`.
- URL grep outside `src-tauri/Cargo.lock` only reports the existing Tauri schema URL and localhost `devUrl`.
