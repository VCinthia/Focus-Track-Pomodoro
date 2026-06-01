# Wave P2-W1 - Session State Machine

Date: 2026-06-01
Status: Draft Restored
Wave ID: `P2-W1`
Source Phase: `P2`
Source Phase Plan: `docs/plans/pomodoro-p2-session-flow-plan.md`
Suggested Branch: `pomodoro/p2-w1-session-state-machine`
Suggested PR Title: `[P2-W1] Implement session state machine`

## Related Issues

- Epic: `N/A`
- Phase: `N/A`
- Execution: `N/A`

## Goal

Centralizar reglas de sesion Pomodoro en contratos y reducer/state machine testeable.

## File Scope

- `src/domain/session/`
- `src/domain/session/sessionTypes.ts`
- `src/domain/session/sessionReducer.ts`
- `src/domain/session/sessionReducer.test.ts`

## Checklist

- [ ] W1.1 Definir estados, eventos, etiquetas nominales, audio local asociado, duraciones reales y resultados.
- [ ] W1.2 Implementar transiciones base.
- [ ] W1.3 Implementar reglas 15/30/45 usando duracion real del audio.
- [ ] W1.4 Cubrir cancelacion y retorno al selector.

## Acceptance Criteria

- 15 y 30 completados preparan descanso.
- 45 completado vuelve a selector.
- Cancelar no cuenta como completada.
- Sesion conserva etiqueta nominal, audio y duracion real separadas.
- No se agregan capabilities, permissions, scopes ni comandos nativos.

## Verification

```powershell
npm test -- sessionReducer
npm run build
```

## Parent Plan Sync

- [ ] Actualizar `R2.1` y `R2.2`.
- [ ] Mantener phase plan alineado.
- [ ] Registrar final status.
