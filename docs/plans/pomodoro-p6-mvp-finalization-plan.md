# Phase Plan P6 - Finalizacion Del MVP

Date: 2026-06-02
Status: Done
Phase: `P6`
Source master plan: `docs/plans/pomodoro-master-plan.md`

## 1. Goal

Cerrar el tramo final del MVP con una experiencia mas pulida: arrancar y terminar sesiones con un fade de volumen corto, simplificar controles redundantes y corregir el cierre real de la ventana.

## 2. Scope

### Included

- Fade-in de volumen de aproximadamente 2 segundos al iniciar una sesion.
- Fade-out de volumen de aproximadamente 2 segundos al terminar o cancelar una sesion.
- Retirar el boton interno de minimizar del widget.
- Cambiar el wording anterior de cierre por `Finalize session`.
- Corregir el boton de cerrar del marco de la app para que cierre correctamente la ventana/proceso.
- Actualizar la documentacion con el nuevo estado funcional.

### Excluded

- Rediseno visual Figma completo.
- Backend, telemetria, updater, autenticacion o cloud sync.
- Cambios de flujo de sesion fuera de las correcciones anteriores.
- Nuevas dependencias sin justificacion explicita.

## 3. Dependencies And Gates

- Depends on: P5 cerrado.
- Gate to open: el audio local, el player y los controles de ventana ya existen.
- Gate to close: fade, controles y cierre pasan smoke desktop y la documentacion queda sincronizada.

## 4. Checklist

- [x] R6.1 Implementar fade de volumen al iniciar la sesion
  Files:
  - `src/domain/audio/`
  - `src/features/player/`
  Acceptance:
  - La sesion arranca desde volumen bajo y llega al volumen objetivo en aproximadamente 2 segundos.
  Verification:
  - `npm test`
  - `npm run build`

- [x] R6.2 Implementar fade de volumen al terminar la sesion
  Files:
  - `src/domain/audio/`
  - `src/features/player/`
  Acceptance:
  - La sesion baja gradualmente el volumen durante aproximadamente 2 segundos antes de detener el audio.
  Verification:
  - `npm test`
  - `npm run build`

- [x] R6.3 Retirar el boton interno de minimizar
  Files:
  - `src/App.tsx`
  - `src/features/windowControls/`
  Acceptance:
  - El widget ya no muestra un boton de minimizar propio.
  - El minimizar queda cubierto por el marco nativo de la ventana.
  Verification:
  - `npm run build`
  - `npm run tauri dev`

- [x] R6.4 Renombrar la accion de cierre de sesion
  Files:
  - `src/App.tsx`
  - `src/features/windowControls/`
  Acceptance:
  - El wording anterior de cierre deja de aparecer como accion primaria del widget.
  - La accion visible pasa a `Finalize session` y solo finaliza la sesion actual.
  Verification:
  - `npm test`
  - `npm run build`

- [x] R6.5 Corregir el boton de cerrar del marco de la app
  Files:
  - `src-tauri/`
  - `src/features/windowControls/`
  Acceptance:
  - El boton de cerrar del marco realmente cierra la ventana y no deja procesos residuales.
  - La app no queda abierta en background tras el cierre.
  Verification:
  - `npm run tauri dev`

- [x] R6.6 Sincronizar docs y validacion final
  Files:
  - `docs/`
  Acceptance:
  - PRD, readiness y documentacion de producto reflejan el estado nuevo.
  - El cierre final del MVP queda claramente separado del rediseno post-MVP.
  Verification:
  - `rg -n "Finalize session|minimizar|fade" docs src src-tauri`

## 5. Exit Criteria

- La sesion arranca y termina con fade de volumen.
- El widget ya no muestra boton interno de minimizar.
- La accion visible pasa a `Finalize session`.
- El boton de cerrar del marco funciona correctamente.
- Docs y planificacion reflejan el nuevo estado real.

## 6. Wave Split

- `docs/plans/waves/pomodoro-p6-w1-mvp-finalization-wave.md`

## 7. Completion Evidence

- `npm test`: passed on 2026-06-02; 11 test files, 48 tests.
- `npm run build`: passed on 2026-06-02.
- `cargo check`: passed from the documented Build Tools environment with ScopeCppSDK include paths.
- `npm run tauri dev`: passed smoke on 2026-06-02 from the documented Build Tools environment; `widget-pomodoro` launched, close request returned true, the process exited, and no residual `widget-pomodoro` process remained.
- `npm run tauri build`: passed on 2026-06-02 from the documented Build Tools environment and regenerated exe, MSI and NSIS artifacts.
- Plain PowerShell `cargo check` remains blocked by the documented local Windows SDK issue (`specstrings_strict.h` missing), not by app code.
