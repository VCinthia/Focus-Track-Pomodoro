# Wave P3-W2 - Window Controls

Date: 2026-06-01
Status: Done
Wave ID: `P3-W2`
Source Phase: `P3`
Source Phase Plan: `docs/plans/pomodoro-p3-ui-window-assets-plan.md`
Suggested Branch: `pomodoro/p3-w2-window-controls`
Suggested PR Title: `[P3-W2] Configure fixed window and controls`

## Related Issues

- Epic: `N/A`
- Phase: `N/A`
- Execution: `N/A`

## Goal

Configurar ventana Tauri fija y conectar minimizar, cancelar sesion y cerrar app con minimo privilegio.

## File Scope

- `src-tauri/tauri.conf.json`
- `src-tauri/capabilities/`
- `src/features/windowControls/`
- `src/features/session/`

## Checklist

- [x] W2.1 Configurar ventana final `300 x 400`.
- [x] W2.2 Deshabilitar redimensionado.
- [x] W2.3 Implementar minimizar.
- [x] W2.4 Implementar cancelar sesion.
- [x] W2.5 Implementar cierre con interrupcion si aplica.
- [x] W2.6 Revisar capabilities/permissions/scopes.

## Acceptance Criteria

- Ventana final fija.
- Minimizar no pausa.
- Cancelar no cierra app.
- Cerrar registra interrupcion si corresponde.
- No se habilitan shell/open, dialog, network, updater, filesystem amplio o comandos nativos custom.

## Verification

```powershell
npm run build
npm run tauri dev
rg -n "capabilities|permissions|scope|fs:|shell|dialog|updater" src-tauri
```

Results on 2026-06-01:

- `npm run build`: passed.
- `npm test`: passed, 2 files and 17 tests.
- `npm run tauri dev`: launched `widget-pomodoro` using the documented Build Tools/Rust environment, then stopped cleanly.
- `rg -n "width|height|resizable|capabilities|permissions|scope" src-tauri`: confirms `300 x 400`, `resizable: false`, existing `core:default`; `scopeguard` matches are Cargo metadata only.
- `rg -n "shell|dialog|updater|fs:|Command|invoke" src src-tauri`: no shell/dialog/updater/filesystem/native invoke usage; `app-shell` and Tauri build command names are false positives.
- `rg -n "https://|http://|youtube|iframe|cdn|script src|telemetry|updater" src src-tauri package.json`: only schema, localhost dev URL, and registry metadata in lockfiles.
- Visual smoke at `300 x 400`: selector -> focus transition -> active focus -> minimize control -> end session -> selector -> active focus -> close control -> exit. Minimize did not pause, end session returned to selector, close produced an interrupted exit state, footer stayed visible, and there was no viewport overflow.
- Added `@tauri-apps/api` as the official Tauri frontend API package required for window minimize, close, and close-request handling; no plugin or extra capability was added.

## Parent Plan Sync

- [x] Actualizar `R3.3` y `R3.4`.
- [x] Mantener phase plan alineado.
- [x] Registrar final status.
