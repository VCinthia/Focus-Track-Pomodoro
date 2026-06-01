# Wave P4-W2 - Session Log

Date: 2026-06-01
Status: Draft Restored
Wave ID: `P4-W2`
Source Phase: `P4`
Source Phase Plan: `docs/plans/pomodoro-p4-audio-persistence-plan.md`
Suggested Branch: `pomodoro/p4-w2-session-log`
Suggested PR Title: `[P4-W2] Persist local session log`

## Related Issues

- Epic: `N/A`
- Phase: `N/A`
- Execution: `N/A`

## Goal

Persistir sesiones localmente y derivar contador diario desde el registro usando app-owned data.

## File Scope

- `src/domain/sessionLog/`
- `src/infrastructure/store/`
- `src/features/windowControls/`
- `src/features/session/`
- `src-tauri/`

## Checklist

- [ ] W2.1 Definir formato local con etiqueta nominal, audio y duracion real.
- [ ] W2.2 Implementar store local oficial o equivalente justificado.
- [ ] W2.3 Derivar contador diario.
- [ ] W2.4 Registrar interrupcion al cancelar/cerrar.
- [ ] W2.5 Registrar descanso salteado.
- [ ] W2.6 Documentar permissions/scopes.

## Acceptance Criteria

- Sesiones completadas incrementan contador diario.
- Interrumpidas no cuentan.
- Descanso salteado queda `skipped`.
- Cerrar con sesion activa guarda `interrupted`.
- No hay home/downloads/desktop/documents/full filesystem.
- No se guardan secretos, tokens, credenciales ni telemetria.

## Verification

```powershell
npm test -- sessionLog
npm test -- close
npm run build
rg -n "fs:|scope|permissions|capabilities|home|download|desktop|document" src-tauri
```

## Parent Plan Sync

- [ ] Actualizar `R4.3` y `R4.4`.
- [ ] Mantener phase plan alineado.
- [ ] Registrar final status.
