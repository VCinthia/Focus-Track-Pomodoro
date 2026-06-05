# Phase Plan P7 - Post-MVP UI Redesign Intake

Date: 2026-06-04
Status: Done - Figma Inputs Documented
Phase: `P7`
Source master plan: `docs/plans/pomodoro-master-plan.md`

## 1. Goal

Definir y congelar los insumos necesarios para redisenar la UI segun Figma antes de abrir una fase de implementacion visual.

## 2. Scope

### Included

- Documentar que frames de Figma son la fuente de verdad.
- Documentar que assets, tokens, copy y reglas de motion se necesitan.
- Definir el formato de handoff esperado para el rediseno.
- Dejar una ruta clara para que la wave de implementacion visual pueda arrancar sin ambiguedades.
- Documentar el nuevo flujo secuencial y los conflictos detectados.

### Excluded

- Cambios de logica de sesion o audio.
- Implementacion visual completa del rediseno.
- Backend, telemetria, updater, autenticacion o cloud sync.

## 3. Dependencies And Gates

- Depends on: P6 cerrado.
- Gate to open: el MVP finalizado ya no cambia funcionalmente.
- Gate to close: el brief de handoff, los assets y las decisiones visuales quedan documentados.
- Close evidence: los PDFs locales de `resources/figma/` estan inventariados en `docs/figma-redesign-flow.md`.

## 4. Checklist

- [x] R7.1 Definir la Figma canonica y los frames finales a implementar.
  Files:
  - `docs/post-mvp-ui-redesign-inputs.md`
  - `docs/figma-redesign-flow.md`
  Acceptance:
  - Queda claro cual es el archivo o frame de Figma que manda sobre el resto.
  Verification:
  - Revision documental.

- [x] R7.2 Enumerar los assets, tokens y copy necesarios.
  Files:
  - `docs/post-mvp-ui-redesign-inputs.md`
  Acceptance:
  - Queda documentado que tipografia, colores, iconos, logos y copy hacen falta.
  Verification:
  - Revision documental.

- [x] R7.3 Definir el paquete de handoff esperado.
  Files:
  - `docs/post-mvp-ui-redesign-inputs.md`
  Acceptance:
  - Queda claro como entregar exports, licencias, notas de motion y reglas de uso.
  Verification:
  - Revision documental.

- [x] R7.4 Alinear la roadmap con el redisenio post-MVP.
  Files:
  - `docs/plans/pomodoro-master-plan.md`
  - `docs/engineering-readiness.md`
  Acceptance:
  - El roadmap deja claro que P7 necesita inputs antes de cualquier implementacion visual.
  Verification:
  - `rg -n "P7|post-MVP|Figma|handoff" docs`

## 5. Exit Criteria

- El brief de handoff visual existe y es utilizable.
- La Figma canonica y los assets requeridos quedan explicitados.
- La fase P8 puede abrirse con el flujo documentado y las decisiones abiertas explicitadas.

## 6. Wave Split

- `docs/plans/waves/pomodoro-p7-w1-ui-redesign-intake-wave.md`

## 7. Completion Evidence

- `resources/figma/` contiene 10 PDFs canonicos para 11 frames, con `4 and 7- 5 minutes reset.pdf` reutilizado para dos estados de descanso.
- Los PDFs son de una pagina y `300 x 400`.
- `docs/figma-redesign-flow.md` documenta ubicacion de frames, secuencias por seleccion, semantica de controles, motion y conflictos.
- `docs/adr/0005-figma-guided-sequential-focus-flow.md` congela la decision de rail secuencial para P8.
- `docs/plans/pomodoro-p8-figma-guided-redesign-plan.md` abre la fase de implementacion.
