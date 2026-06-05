# Wave P7-W1 - UI Redesign Intake

Date: 2026-06-04
Status: Done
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

Documentar los PDFs de Figma recibidos, el nuevo flujo secuencial, los controles y el handoff necesario para poder implementar luego el redisenio sin ambiguedades.

## File Scope

- `docs/post-mvp-ui-redesign-inputs.md`
- `docs/figma-redesign-flow.md`
- `docs/adr/0005-figma-guided-sequential-focus-flow.md`
- `docs/plans/`
- `docs/engineering-readiness.md`
- `docs/plans/pomodoro-master-plan.md`

## Checklist

- [x] W7.1 Definir la Figma canonica y los frames que se deben respetar.
- [x] W7.2 Enumerar los assets graficos necesarios: logo, iconos, ilustraciones y variantes.
- [x] W7.3 Enumerar los tokens visuales necesarios: tipografia, colores, spacing, radio y motion.
- [x] W7.4 Documentar copy, estados y reglas de handoff en `docs/post-mvp-ui-redesign-inputs.md`.
- [x] W7.5 Alinear master plan y readiness con el brief de intake.
- [x] W7.6 Crear fase P8 y waves de implementacion.

## Acceptance Criteria

- Los PDFs locales de Figma quedan documentados como fuente canonica.
- Queda documentada la lista de assets, tokens y decisiones confirmadas.
- Queda claro que la implementacion visual arranca en P8.

## Verification

```powershell
rg -n "Figma|asset|token|copy|handoff|redisen" docs
```

## Parent Plan Sync

- [x] Actualizar `R7.1`, `R7.2`, `R7.3` y `R7.4`.
- [x] Mantener el brief de handoff como fuente de verdad para el rediseno visual.
- [x] Registrar P8 como fase de implementacion.

## Verification Results

- `Get-ChildItem resources/figma`: confirma 10 PDFs locales.
- PDF metadata check: todos los PDFs son de una pagina y `300 x 400`.
- `docs/figma-redesign-flow.md`: documenta 11 frames, reutilizando el PDF de descanso para frames 4 y 7.
