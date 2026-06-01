# Wave P5-W2 - Build And Release

Date: 2026-06-01
Status: Draft Restored
Wave ID: `P5-W2`
Source Phase: `P5`
Source Phase Plan: `docs/plans/pomodoro-p5-verification-release-plan.md`
Suggested Branch: `pomodoro/p5-w2-build-release`
Suggested PR Title: `[P5-W2] Build and document MVP release`

## Related Issues

- Epic: `N/A`
- Phase: `N/A`
- Execution: `N/A`

## Goal

Generar build Tauri final del MVP y sincronizar documentacion con evidencia real.

## File Scope

- `src-tauri/`
- `package.json`
- `docs/`

## Checklist

- [ ] W2.1 Ejecutar smoke manual final.
- [ ] W2.2 Ejecutar `npm run tauri build`.
- [ ] W2.3 Localizar artefacto generado.
- [ ] W2.4 Actualizar docs con evidencia y riesgos.
- [ ] W2.5 Confirmar updater automatico deshabilitado.
- [ ] W2.6 Registrar code signing como futuro si se distribuye.

## Acceptance Criteria

- Build final pasa.
- Artefacto verificable existe.
- No hay updater automatico ni contenido remoto.
- Capabilities/permissions/scopes documentados.
- Docs finales reflejan estado real.

## Verification

```powershell
npm run build
npm run tauri build
rg -n "updater|https://|http://|youtube|iframe|cdn|script src|telemetry" src src-tauri package.json
rg -n "capabilities|permissions|scope|fs:" src-tauri
```

## Parent Plan Sync

- [ ] Actualizar `R5.3`, `R5.4`, `R5.5`.
- [ ] Mantener phase plan alineado.
- [ ] Registrar final status.
