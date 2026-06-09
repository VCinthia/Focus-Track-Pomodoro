# Phase Plan P8 - Figma Guided Redesign Implementation

Date: 2026-06-08
Status: Done - App-Owned Titlebar Verified
Phase: `P8`
Source master plan: `docs/plans/pomodoro-master-plan.md`
Source flow: `docs/figma-redesign-flow.md`

## 1. Goal

Implementar el redisenio post-MVP basado en los PDFs de Figma y el flujo pulido de foco/descanso, manteniendo la app local-first, offline y fija en `300 x 400`.

## 2. Scope

### Included

- Actualizar el modelo de sesion para soportar el flujo Figma y el selector libre post-descanso de P8-W5.
- Implementar la semantica diferenciada de `Finalize session`, `Stop`, back arrow y next.
- Implementar la UI segun los frames de `resources/figma/`.
- Agregar transiciones visuales armoniosas entre frames.
- Mantener fade de audio, persistencia local, contador diario y cierre Tauri.
- Actualizar tests, smoke checks y documentacion.
- Sincronizar el interlude local de 7 segundos con el timing de transiciones hacia foco.
- Reemplazar el marco nativo por una barra propia `✨ Focus Track` con controles `-` y `x` derivados de piezas graficas.

### Excluded

- Backend, cloud sync, telemetria, autenticacion o updater.
- Cambiar el tamano fijo `300 x 400` salvo nueva decision explicita.
- Cargar assets remotos o dependencias visuales desde CDN.
- Code signing y CSP estricta para distribucion externa.

## 3. Dependencies And Gates

- Depends on: P7 cerrado con Figma PDFs documentados.
- Gate to open P8-W1: usar las decisiones confirmadas de `docs/figma-redesign-flow.md`.
- Gate to close P8: tests, build web, Tauri dev smoke y Tauri release build pasan con el flujo Figma implementado.

## 4. Checklist

- [x] R8.1 Modelar el rail secuencial de sesiones.
  Files:
  - `src/domain/session/`
  - `src/features/session/`
  - `src/domain/session/*.test.ts`
  Acceptance:
  - Seleccionar `15`, `30` o `45` inicia la secuencia desde el frame correspondiente.
  - La ruta normal siempre termina en frame 10 despues de `45`.
  Verification:
  - `npm test -- session`
  - `npm test`
  Evidence:
  - P8-W1 verified on 2026-06-04 with `npm test -- session` and `npm test`.

- [x] R8.2 Implementar controles nuevos.
  Files:
  - `src/domain/session/`
  - `src/features/session/`
  - `src/features/windowControls/`
  Acceptance:
  - `Finalize session`, `Stop`, back arrow y next tienen efectos distintos y testeados.
  Verification:
  - `npm test -- session`
  - `npm test -- close`
  Evidence:
  - P8-W1 verified separate reducer/control events for `Finalize session`, `Stop`, back discard and `Next` with `npm test -- session`.

- [x] R8.3 Implementar UI basada en frames Figma.
  Files:
  - `src/features/session/`
  - `src/App.css`
  - `src/assets/`
  Acceptance:
  - Las pantallas implementadas corresponden a los 11 frames documentados.
  - El layout no desborda en `300 x 400`.
  Verification:
  - `npm run build`
  - Smoke visual desktop.
  Evidence:
  - P8-W2 verified on 2026-06-05 with `npm run build` and Playwright/Chrome smoke at `300 x 400`.
  - Superseded by P8-W4 for visual fidelity: the runtime now uses PDF-derived local artwork crops while keeping dynamic React controls.

- [x] R8.4 Implementar transiciones visuales.
  Files:
  - `src/features/session/`
  - `src/App.css`
  Acceptance:
  - Las transiciones son armoniosas, cortas y respetan `prefers-reduced-motion`.
  - No interfieren con el fade de audio existente.
  Verification:
  - `npm run build`
  - Smoke visual desktop.
  Evidence:
  - P8-W3 verified on 2026-06-05 with `npm run build` and Chrome CDP smoke at `300 x 400`.
  - Frame content remounts per visual frame key and uses a `260ms` opacity/vertical-offset CSS transition under `prefers-reduced-motion: no-preference`.
  - `prefers-reduced-motion: reduce` disables transition timing and movement.
  - Audio fade remains in the existing audio controller path and is not tied to visual route motion.
  - P8-W4 corrected the visual layer against the actual PDFs, using derived local artwork assets and icon controls.
  - P8-W4 verification added `npm test`, `npm run build`, browser smoke at `300 x 400` and `npm run tauri build`.

- [x] R8.5 Validacion final y docs.
  Files:
  - `docs/`
  - `src-tauri/`
  Acceptance:
  - Documentacion, PRD, readiness y master plan reflejan la realidad implementada.
  - No hay procesos residuales tras cierre.
  Verification:
  - `npm test`
  - `npm run build`
  - `cargo check`
  - `npm run tauri dev`
  - `npm run tauri build`
  Evidence:
  - `npm test`: passed, 12 test files and 52 tests.
  - `cargo check --manifest-path src-tauri/Cargo.toml`: passed from Build Tools with Rust in `PATH` and ScopeCppSDK in `INCLUDE`.
  - Tauri dev smoke opened `widget-pomodoro.exe`, closed via `CloseMainWindow` and left no residual process.
  - `npm run tauri build`: passed and generated release exe, MSI and NSIS.
  - Release smoke opened and closed `src-tauri/target/release/widget-pomodoro.exe` with no residual process.

- [x] R8.6 Pulir fidelidad visual y flujo post-descanso.
  Files:
  - `src/domain/session/`
  - `src/features/session/`
  - `src/App.css`
  - `resources/figma-assets/`
  - `docs/`
  Acceptance:
  - Start permanece visible aproximadamente 2 segundos.
  - Las transiciones de foco no obligan a clickear una unica opcion activa.
  - Despues de descanso, el selector muestra `15`, `30` y `45`.
  - Frame 10 permanece aproximadamente 3 segundos y vuelve a selector.
  - Goodbye muestra `GoodBye 🎐`.
  Verification:
  - `npm test`
  - `npm run build`
  - Browser smoke `300 x 400`
  - `npm run tauri build`
  Evidence:
  - `npm test`: passed, 12 test files and 54 tests.
  - `npm run build`: passed.
  - Browser timing smoke confirmed start through approximately 1.5 seconds and selector after approximately 2.3 seconds.
  - Visual smoke at `300 x 400` covered selector, focus 15, rest, selector post-rest, focus 45, completed, selector post-completed and finalize-to-goodbye with no overflow.
  - Play/pause icon smoke confirmed `icon-play.png -> icon-pause.png -> icon-play.png` with accessible labels preserved.
  - `npm run tauri build`: passed and regenerated release exe, MSI and NSIS.

- [x] R8.7 Sincronizar duracion de interlude.
  Files:
  - `resources/pomodoro-session-audios/interlude session.mp3`
  - `src/domain/session/`
  - `src/features/session/`
  - `docs/`
  Acceptance:
  - `interlude session.mp3` reproduce aproximadamente 7 segundos.
  - Las transiciones hacia foco esperan la duracion verificada del interlude antes de iniciar el audio activo.
  - Start, break y completed conservan sus delays de P8-W5.
  - No se agrega contenido remoto runtime ni permisos Tauri.
  Verification:
  - `npm test`
  - `npm run build`
  - `rg -n "verifiedInterludeDuration|focusTransitionDurationMs|interlude session|7 seconds|0:07" src docs`
  Evidence:
  - `interlude session.mp3` verified with `ffmpeg`: `Duration: 00:00:07.03`, playback reached `time=00:00:07.00`.
  - `npm test`: passed, 13 test files and 56 tests.
  - `npm run build`: passed.
  - Runtime safety grep found no `youtube`, `iframe`, `cdn`, `script src`, `telemetry` or `updater` references in `src` or `src-tauri`.

- [x] R8.8 Implementar marco propio de app.
  Files:
  - `src-tauri/tauri.conf.json`
  - `src-tauri/capabilities/default.json`
  - `src/features/windowControls/`
  - `src/features/session/SessionFlow.tsx`
  - `src/App.css`
  - `resources/figma-assets/`
  - `docs/`
  Acceptance:
  - La ventana Tauri usa `decorations: false`.
  - La barra propia muestra `✨ Focus Track`, `Finalize session`, `-` y `x` sin overflow en `300 x 400`.
  - `-` minimiza sin pausar sesion ni audio.
  - `x` usa el cierre seguro existente con persistencia, fade-out y salida explicita.
  - La zona de titulo permite drag en runtime Tauri.
  Verification:
  - `npm test`
  - `npm run build`
  - Browser/CDP smoke `300 x 400`
  - `npm run tauri build`
  Evidence:
  - `npm test`: passed, 14 test files and 58 tests.
  - `npm run build`: passed.
  - Browser/CDP smoke at `300 x 400` verified selector and focus 15 with `✨ Focus Track`, own `-`/`x` controls and no overflow.
  - `npm run tauri build`: passed and regenerated release exe, MSI and NSIS.
  - Release desktop smoke verified app-owned titlebar, minimize via `-`, close via `x` and no residual `widget-pomodoro` process.

## 5. Exit Criteria

- El flujo Figma documentado esta implementado.
- El usuario puede iniciar en `15`, `30` o `45`; `15` y `30` vuelven al selector despues de descanso y `45` vuelve al selector despues de completed.
- `Finalize session`, `Stop`, back arrow y next cumplen la semantica documentada.
- El descanso mantiene copy nominal y timer efectivo de `00:00` a `05:51`.
- Las transiciones hacia foco reproducen el interlude local completo de 7 segundos antes de iniciar el audio activo.
- La UI respeta los frames locales de Figma, la ventana fija y la barra propia `✨ Focus Track`.
- Las transiciones visuales son suaves y accesibles.
- Tests, build y smokes Tauri pasan.

## 6. Wave Split

- `docs/plans/waves/pomodoro-p8-w1-sequential-flow-state-wave.md`
- `docs/plans/waves/pomodoro-p8-w2-figma-frame-ui-wave.md`
- `docs/plans/waves/pomodoro-p8-w3-motion-release-smoke-wave.md`
- `docs/plans/waves/pomodoro-p8-w4-pdf-faithful-ui-fix-wave.md`
- `docs/plans/waves/pomodoro-p8-w5-figma-flow-polish-wave.md`
- `docs/plans/waves/pomodoro-p8-w6-interlude-duration-wave.md`
- `docs/plans/waves/pomodoro-p8-w7-app-owned-titlebar-wave.md`
