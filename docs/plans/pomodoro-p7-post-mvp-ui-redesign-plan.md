# Phase Plan P7 - Post-MVP UI Redesign Intake

Date: 2026-06-02
Status: Pending Inputs
Phase: `P7`
Source master plan: `docs/plans/pomodoro-master-plan.md`

## 1. Goal

Definir y congelar los insumos necesarios para redisenar la UI segun Figma antes de abrir una wave de implementacion visual.

## 2. Scope

### Included

- Documentar que frames de Figma son la fuente de verdad.
- Documentar que assets, tokens, copy y reglas de motion se necesitan.
- Definir el formato de handoff esperado para el rediseno.
- Dejar una ruta clara para que la wave de implementacion visual pueda arrancar sin ambiguedades.

### Excluded

- Cambios de logica de sesion o audio.
- Implementacion visual completa del rediseno.
- Backend, telemetria, updater, autenticacion o cloud sync.

## 3. Dependencies And Gates

- Depends on: P6 cerrado.
- Gate to open: el MVP finalizado ya no cambia funcionalmente.
- Gate to close: el brief de handoff, los assets y las decisiones visuales quedan documentados en un archivo nuevo.

## 4. Checklist

- [ ] R7.1 Definir la Figma canonica y los frames finales a implementar.
  Files:
  - `docs/post-mvp-ui-redesign-inputs.md`
  Acceptance:
  - Queda claro cual es el archivo o frame de Figma que manda sobre el resto.
  Verification:
  - Revision documental.

- [ ] R7.2 Enumerar los assets, tokens y copy necesarios.
  Files:
  - `docs/post-mvp-ui-redesign-inputs.md`
  Acceptance:
  - Queda documentado que tipografia, colores, iconos, logos y copy hacen falta.
  Verification:
  - Revision documental.

- [ ] R7.3 Definir el paquete de handoff esperado.
  Files:
  - `docs/post-mvp-ui-redesign-inputs.md`
  Acceptance:
  - Queda claro como entregar exports, licencias, notas de motion y reglas de uso.
  Verification:
  - Revision documental.

- [ ] R7.4 Alinear la roadmap con el redisenio post-MVP.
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
- La wave de implementacion visual puede abrirse sin tener que reinterpretar requisitos.

## 6. Wave Split

- `docs/plans/waves/pomodoro-p7-w1-ui-redesign-intake-wave.md`
