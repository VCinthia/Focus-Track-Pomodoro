# Wave P7-W1 - UI Redesign Intake

Date: 2026-06-02
Status: Draft
Wave ID: `P7-W1`
Source Phase: `P7`
Source Phase Plan: `docs/plans/pomodoro-p7-post-mvp-ui-redesign-plan.md`
Suggested Branch: `pomodoro/p7-w1-ui-redesign-intake`
Suggested PR Title: `[P7-W1] Document post-MVP UI redesign inputs`

## Related Issues

- Epic: `N/A`
- Phase: `N/A`
- Execution: `N/A`

## Goal

Documentar, en un archivo nuevo, todo lo que hace falta para poder implementar luego el redisenio UI basado en Figma sin ambiguedades de assets, tokens ni copy.

## File Scope

- `docs/post-mvp-ui-redesign-inputs.md`
- `docs/plans/`
- `docs/engineering-readiness.md`
- `docs/plans/pomodoro-master-plan.md`

## Checklist

- [ ] W7.1 Definir la Figma canonica y los frames que se deben respetar.
- [ ] W7.2 Enumerar los assets graficos necesarios: logo, iconos, ilustraciones y variantes.
- [ ] W7.3 Enumerar los tokens visuales necesarios: tipografia, colores, spacing, radio y motion.
- [ ] W7.4 Documentar copy, estados y reglas de handoff en `docs/post-mvp-ui-redesign-inputs.md`.
- [ ] W7.5 Alinear master plan y readiness con el brief de intake.

## Acceptance Criteria

- El archivo nuevo deja claro que se necesita de Figma antes de implementar el redisenio.
- Queda documentada la lista de assets y tokens que faltan.
- Queda claro que el post-MVP visual no arranca sin ese handoff.

## Verification

```powershell
rg -n "Figma|asset|token|copy|handoff|redisen" docs
```

## Parent Plan Sync

- [ ] Actualizar `R7.1`, `R7.2`, `R7.3` y `R7.4`.
- [ ] Mantener el brief de handoff como fuente de verdad para el rediseno visual.
