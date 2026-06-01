# Wave P3-W1 - Visual Assets And Layout

Date: 2026-06-01
Status: Draft Restored
Wave ID: `P3-W1`
Source Phase: `P3`
Source Phase Plan: `docs/plans/pomodoro-p3-ui-window-assets-plan.md`
Suggested Branch: `pomodoro/p3-w1-visual-assets-layout`
Suggested PR Title: `[P3-W1] Build compact visual layout`

## Related Issues

- Epic: `N/A`
- Phase: `N/A`
- Execution: `N/A`

## Goal

Construir interfaz visual compacta y organizar assets locales para pantallas MVP sin contenido remoto.

## File Scope

- `src/assets/`
- `src/App.tsx`
- `src/features/`
- `src/styles/`

## Checklist

- [ ] W1.1 Exportar/organizar assets visuales locales.
- [ ] W1.2 Definir layout base `300 x 400`.
- [ ] W1.3 Renderizar pantallas MVP.
- [ ] W1.4 Aplicar footer `CinthiaRV - 2026`.
- [ ] W1.5 Verificar que no hay assets remotos.

## Acceptance Criteria

- UI cabe en `300 x 400`.
- Texto no se superpone.
- Footer visible correcto.
- Assets locales.
- No CDNs, URLs remotas, iframes o scripts remotos.

## Verification

```powershell
npm run build
rg "CinthiaRV - 2026" src
rg -n "https://|http://|cdn|iframe|script src" src
```

## Parent Plan Sync

- [ ] Actualizar `R3.1` y `R3.2`.
- [ ] Mantener phase plan alineado.
- [ ] Registrar final status.
