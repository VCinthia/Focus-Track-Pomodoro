# Wave P8-W2 - Figma Frame UI

Date: 2026-06-04
Status: Verified - visually superseded by P8-W4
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

- [x] W8.6 Mapear cada frame Figma a una pantalla o componente concreto.
- [x] W8.7 Implementar selector frame 2 con botones `15`, `30` y `45`.
- [x] W8.8 Implementar frames activos `15`, `30`, `45` y descanso reutilizable.
- [x] W8.9 Implementar frames de transicion 1, transicion 2, completed y goodbye.
- [x] W8.10 Verificar que copy, controles, footer y layout no desborden en `300 x 400`.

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

Verified on 2026-06-05:

- `npm run build` passed: `tsc && vite build`.
- Playwright/Chrome visual smoke passed at `300 x 400` for selector, focus 15, rest, transition 1 and goodbye.
- Visual smoke reported `document` and `body` at `300 x 400` with no overflowing elements.

Deferred to P8-W3:

- Full desktop Tauri smoke and release build.
- Final motion/release hardening beyond the baseline frame-entry transition added in W2.

## Visual Divergence

- Superseded note: P8-W4 replaces this CSS-native visual reconstruction with PDF-derived local runtime assets and removes non-Figma controls.
- Runtime UI is implemented as CSS-native React frames instead of embedding the PDF exports.
- PDF rendering tooling was not available in the active shell, so the implementation uses `docs/figma-redesign-flow.md` and the local PDF filenames/roles as the visual contract.
- No remote assets, CDN resources, Tauri permissions, capabilities or filesystem scopes were added.

## Parent Plan Sync

- [x] Actualizar `R8.3`.
- [x] Registrar cualquier divergencia visual aprobada contra los PDFs.
