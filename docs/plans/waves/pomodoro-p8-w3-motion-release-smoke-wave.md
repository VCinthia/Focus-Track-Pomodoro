# Wave P8-W3 - Motion And Release Smoke

Date: 2026-06-05
Status: Verified
Wave ID: `P8-W3`
Source Phase: `P8`
Source Phase Plan: `docs/plans/pomodoro-p8-figma-guided-redesign-plan.md`
Suggested Branch: `codex/p8-w3-motion-release-smoke`
Suggested PR Title: `[P8-W3] Add Figma motion and release smoke`

## Goal

Agregar transiciones armoniosas entre frames, validar accesibilidad de motion y cerrar la verificacion desktop/release del redisenio.

## File Scope

- `src/features/session/`
- `src/App.css`
- `src-tauri/`
- `docs/`

## Checklist

- [x] W8.11 Implementar transiciones frame-to-frame de `220ms` a `320ms`.
- [x] W8.12 Respetar `prefers-reduced-motion`.
- [x] W8.13 Verificar que las transiciones no interfieran con fade de audio.
- [x] W8.14 Ejecutar smoke Tauri dev del flujo `15 -> 30 -> 45`.
- [x] W8.15 Ejecutar build release y sincronizar evidencia final.

## Acceptance Criteria

- Las transiciones son consistentes entre todos los frames.
- No hay overflow, flicker persistente ni layout shift visible en `300 x 400`.
- Cierre nativo sigue sin procesos residuales.
- La documentacion final refleja el redisenio implementado.

## Verification

```powershell
npm test
npm run build
cargo check
npm run tauri dev
npm run tauri build
```

Evidence captured on 2026-06-05:

- `npm test`: passed, 12 test files and 53 tests.
- `npm run build`: passed.
- `git diff --check`: passed with only expected LF/CRLF working-copy warnings.
- Remote-content grep without `Cargo.lock`: only Tauri schema and localhost `devUrl`.
- Capabilities/filesystem grep: only `permissions: ["core:default"]`; `scopeguard` appears only as a crate in `Cargo.lock`.
- Chrome CDP visual smoke at `300 x 400`: selector, focus 15, rest after 15, focus 30, rest after 30, focus 45 and goodbye rendered without document/body/element overflow.
- Chrome CDP reduced-motion smoke: `prefers-reduced-motion: reduce` reports `0s` transition and `transform: none`.
- `cargo check --manifest-path src-tauri/Cargo.toml`: passed from Build Tools with Rust in `PATH` and ScopeCppSDK in `INCLUDE`.
- Tauri dev smoke: `widget-pomodoro.exe` opened from Build Tools, `CloseMainWindow` returned true and no residual `widget-pomodoro` processes remained.
- `npm run tauri build`: passed and generated release exe, MSI and NSIS.
- Release smoke: `src-tauri/target/release/widget-pomodoro.exe` opened, closed through `CloseMainWindow` and left no residual `widget-pomodoro` processes.

## Parent Plan Sync

- [x] Actualizar `R8.4` y `R8.5`.
- [x] Marcar P8 completo solo con evidencia real.
