# Wave P6-W1 - Finalizacion Del MVP

Date: 2026-06-02
Status: Done
Wave ID: `P6-W1`
Source Phase: `P6`
Source Phase Plan: `docs/plans/pomodoro-p6-mvp-finalization-plan.md`
Suggested Branch: `pomodoro/p6-w1-mvp-finalization`
Suggested PR Title: `[P6-W1] Finalize MVP controls and audio ramp`

## Related Issues

- Epic: `N/A`
- Phase: `N/A`
- Execution: `N/A`

## Goal

Cerrar los ultimos detalles funcionales del MVP con dos cambios visibles y un fix critico: volumen con rampas cortas al inicio y cierre, limpieza de controles redundantes y cierre correcto desde el marco de la ventana.

## File Scope

- `src/App.tsx`
- `src/domain/audio/`
- `src/features/player/`
- `src/features/windowControls/`
- `src-tauri/`
- `docs/`

## Checklist

- [x] W6.1 Agregar fade de volumen de aproximadamente 2 segundos al iniciar una sesion.
- [x] W6.2 Agregar fade de volumen de aproximadamente 2 segundos al terminar o cancelar una sesion.
- [x] W6.3 Eliminar el boton interno de minimizar del widget.
- [x] W6.4 Cambiar la accion visible anterior por `Finalize session`.
- [x] W6.5 Corregir el boton de cerrar del marco para que cierre realmente la app.
- [x] W6.6 Actualizar docs y verificar que no queden procesos residuales.

## Acceptance Criteria

- La sesion empieza con volumen bajo y sube en forma gradual.
- La sesion termina con volumen descendente antes de detener el audio.
- El widget ya no expone un boton interno de minimizar.
- La accion visible se llama `Finalize session`.
- El boton de cerrar del marco funciona y la app no queda en segundo plano.
- La documentacion describe el nuevo estado real del MVP.

## Verification

```powershell
npm test
npm run build
npm run tauri dev
rg -n "Finalize session|minimize|fade" src src-tauri docs
```

## Verification Results

- `npm test`: passed on 2026-06-02; 11 test files, 48 tests.
- `npm run build`: passed on 2026-06-02.
- `cargo check`: passed from the documented Build Tools environment with Rust in `PATH` and ScopeCppSDK in `INCLUDE`.
- `npm run tauri dev`: passed smoke from the documented Build Tools environment; the app launched, scripted close returned true, `widget-pomodoro` exited, and no residual app process remained.
- `npm run tauri build`: passed from the documented Build Tools environment and regenerated exe, MSI and NSIS artifacts.
- Plain PowerShell `cargo check`: blocked before app code by the documented incomplete Windows SDK (`specstrings_strict.h` missing).

## Parent Plan Sync

- [x] Actualizar `R6.1`, `R6.2`, `R6.3`, `R6.4`, `R6.5` y `R6.6`.
- [x] Mantener el master plan y la readiness alineados con el nuevo estado del MVP.
- [x] Registrar el cierre real de P6 antes de abrir el rediseno visual post-MVP.
