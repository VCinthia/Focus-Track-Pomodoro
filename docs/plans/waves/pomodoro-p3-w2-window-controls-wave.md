# Wave P3-W2 - Window Controls

Date: 2026-06-01
Status: Draft Restored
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

- [ ] W2.1 Configurar ventana final `300 x 400`.
- [ ] W2.2 Deshabilitar redimensionado.
- [ ] W2.3 Implementar minimizar.
- [ ] W2.4 Implementar cancelar sesion.
- [ ] W2.5 Implementar cierre con interrupcion si aplica.
- [ ] W2.6 Revisar capabilities/permissions/scopes.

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

## Parent Plan Sync

- [ ] Actualizar `R3.3` y `R3.4`.
- [ ] Mantener phase plan alineado.
- [ ] Registrar final status.
