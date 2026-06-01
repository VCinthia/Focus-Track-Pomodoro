# Wave P5-W1 - Tests

Date: 2026-06-01
Status: Draft Restored
Wave ID: `P5-W1`
Source Phase: `P5`
Source Phase Plan: `docs/plans/pomodoro-p5-verification-release-plan.md`
Suggested Branch: `pomodoro/p5-w1-tests`
Suggested PR Title: `[P5-W1] Consolidate MVP tests`

## Related Issues

- Epic: `N/A`
- Phase: `N/A`
- Execution: `N/A`

## Goal

Consolidar pruebas automatizadas del MVP y checks security-first.

## File Scope

- `src/**/*.test.ts`
- `src/**/*.test.tsx`
- `src/domain/`
- `src/features/`
- `package.json`

## Checklist

- [ ] W1.1 Tests de state machine y timer con duraciones reales no exactas.
- [ ] W1.2 Tests de audio y session log.
- [ ] W1.3 Tests de controles criticos UI.
- [ ] W1.4 Documentar gaps de smoke manual.
- [ ] W1.5 Checks estaticos contra runtime remoto, updater y filesystem amplio.

## Acceptance Criteria

- `npm test` pasa.
- Reglas 15/30/45/break cubiertas.
- Timer cubre descanso `00:05:50.87`.
- Play/stop, skip break, cancelar y close cubiertos o con smoke documentado.
- Checks detectan CDNs, YouTube, iframes, scripts remotos, updater y filesystem amplio.

## Verification

```powershell
npm test
npm run build
rg -n "https://|http://|youtube|iframe|cdn|script src|telemetry|updater" src src-tauri package.json
rg -n "capabilities|permissions|scope|fs:" src-tauri
```

## Parent Plan Sync

- [ ] Actualizar `R5.1` y `R5.2`.
- [ ] Mantener phase plan alineado.
- [ ] Registrar final status.
