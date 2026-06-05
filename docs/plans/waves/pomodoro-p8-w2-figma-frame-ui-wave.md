# Wave P8-W2 - Figma Frame UI

Date: 2026-06-04
Status: Draft
Wave ID: `P8-W2`
Source Phase: `P8`
Source Phase Plan: `docs/plans/pomodoro-p8-figma-guided-redesign-plan.md`
Suggested Branch: `codex/p8-w2-figma-frame-ui`
Suggested PR Title: `[P8-W2] Implement Figma frame UI`

## Goal

Implementar la UI visual de los 11 frames Figma sobre el estado secuencial ya preparado en P8-W1.

## File Scope

- `src/features/session/`
- `src/features/windowControls/`
- `src/App.css`
- `src/assets/`
- `resources/figma/`
- `docs/figma-redesign-flow.md`

## Checklist

- [ ] W8.6 Mapear cada frame Figma a una pantalla o componente concreto.
- [ ] W8.7 Implementar selector frame 2 con botones `15`, `30` y `45`.
- [ ] W8.8 Implementar frames activos `15`, `30`, `45` y descanso reutilizable.
- [ ] W8.9 Implementar frames de transicion 1, transicion 2, completed y goodbye.
- [ ] W8.10 Verificar que copy, controles, footer y layout no desborden en `300 x 400`.

## Acceptance Criteria

- Cada PDF de `resources/figma/` tiene una contraparte implementada.
- El frame reusable de descanso se renderiza correctamente para los dos contextos.
- Los controles visibles corresponden a la semantica definida en P8-W1.
- La UI no usa assets remotos y no agrega permisos Tauri.

## Verification

```powershell
npm test
npm run build
npm run tauri dev
```

## Parent Plan Sync

- [ ] Actualizar `R8.3`.
- [ ] Registrar cualquier divergencia visual aprobada contra los PDFs.
