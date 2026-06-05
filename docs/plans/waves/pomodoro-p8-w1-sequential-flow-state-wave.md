# Wave P8-W1 - Sequential Flow State

Date: 2026-06-04
Status: Verified
Wave ID: `P8-W1`
Source Phase: `P8`
Source Phase Plan: `docs/plans/pomodoro-p8-figma-guided-redesign-plan.md`
Suggested Branch: `codex/p8-w1-sequential-flow-state`
Suggested PR Title: `[P8-W1] Implement sequential focus flow state`

## Goal

Actualizar el modelo de sesion para soportar el rail secuencial definido por Figma antes de cambiar la UI visual.

## File Scope

- `src/domain/session/`
- `src/features/session/`
- `src/features/player/`
- `src/domain/session/*.test.ts`
- `docs/figma-redesign-flow.md`
- `docs/plans/pomodoro-p8-figma-guided-redesign-plan.md`

## Checklist

- [x] W8.1 Implementar las decisiones confirmadas de `Finalize session` y duracion efectiva del descanso.
- [x] W8.2 Agregar estado de secuencia para iniciar en `15`, `30` o `45`.
- [x] W8.3 Implementar ruta normal `15 -> rest -> 30 -> rest -> 45 -> completed`.
- [x] W8.4 Implementar `Finalize session`, `Stop`, back arrow y next con eventos separados.
- [x] W8.5 Cubrir persistencia/conteo para completed, discarded, skipped y forced completion segun decision final.

## Acceptance Criteria

- El reducer o state machine representa frame actual y siguiente frame sin depender de texto visual.
- Frame 4 y frame 7 comparten visual pero conservan contexto de secuencia distinto.
- Back arrow descarta sin contar ni persistir el elapsed descartado.
- Next avanza al siguiente foco y no deja al usuario detenido en descanso.
- `Finalize session` completa y cuenta la sesion antes de navegar al goodbye frame.
- El descanso conserva copy nominal y timer efectivo de `00:00` a `05:51`.
- Tests cubren rutas desde `15`, `30` y `45`.

## Verification

```powershell
npm test -- session
npm test
npm run build
```

Verified on 2026-06-04:

- `npm test -- session` passed: 8 test files, 33 tests.
- `npm test` passed: 12 test files, 53 tests.
- `npm run build` passed: `tsc && vite build`.

## Parent Plan Sync

- [x] Actualizar `R8.1` y `R8.2`.
- [x] Mantener `docs/figma-redesign-flow.md` como contrato vigente.
