# Wave P2-W2 - Timer And Break Flow

Date: 2026-06-01
Status: Draft Restored
Wave ID: `P2-W2`
Source Phase: `P2`
Source Phase Plan: `docs/plans/pomodoro-p2-session-flow-plan.md`
Suggested Branch: `pomodoro/p2-w2-timer-break-flow`
Suggested PR Title: `[P2-W2] Implement timer and break flow`

## Related Issues

- Epic: `N/A`
- Phase: `N/A`
- Execution: `N/A`

## Goal

Agregar temporizador derivado, pausa/reanudacion e integracion React minima del flujo.

## File Scope

- `src/domain/timer/`
- `src/domain/timer/timer.test.ts`
- `src/features/session/`
- `src/App.tsx`

## Checklist

- [ ] W2.1 Calcular `elapsed`, `remaining` y `progress` contra `sessionDuration`.
- [ ] W2.2 Formatear `MM:SS` y `-MM:SS`.
- [ ] W2.3 Implementar pausa/reanudacion.
- [ ] W2.4 Integrar flujo minimo en React.

## Acceptance Criteria

- Timer deriva tiempo desde timestamps.
- `remaining` y `progress` usan duracion real del audio.
- Pausa congela progreso y reanudacion continua.
- Break nominal puede completarse o saltearse.
- Descanso cubre duracion no exacta `00:05:50.87`.
- No se agregan permissions ni contenido remoto.

## Verification

```powershell
npm test -- timer
npm test -- session
npm run build
rg -n "https://|http://|youtube|iframe|cdn|script src" src
```

## Parent Plan Sync

- [ ] Actualizar `R2.3` y `R2.4`.
- [ ] Mantener phase plan alineado.
- [ ] Registrar final status.
