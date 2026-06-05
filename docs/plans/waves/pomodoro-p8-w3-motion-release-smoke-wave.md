# Wave P8-W3 - Motion And Release Smoke

Date: 2026-06-04
Status: Draft
Wave ID: `P8-W3`
Source Phase: `P8`
Source Phase Plan: `docs/plans/pomodoro-p8-figma-guided-redesign-plan.md`
Suggested Branch: `codex/p8-w3-motion-release-smoke`
Suggested PR Title: `[P8-W3] Add Figma motion and release smoke`

## Goal

Agregar transiciones armoniosas entre frames, validar accesibilidad de motion y cerrar la verificacion desktop/release del redisenio.

## File Scope

- `src/features/session/`
- `src/App.css`
- `src-tauri/`
- `docs/`

## Checklist

- [ ] W8.11 Implementar transiciones frame-to-frame de `220ms` a `320ms`.
- [ ] W8.12 Respetar `prefers-reduced-motion`.
- [ ] W8.13 Verificar que las transiciones no interfieran con fade de audio.
- [ ] W8.14 Ejecutar smoke Tauri dev del flujo `15 -> 30 -> 45`.
- [ ] W8.15 Ejecutar build release y sincronizar evidencia final.

## Acceptance Criteria

- Las transiciones son consistentes entre todos los frames.
- No hay overflow, flicker persistente ni layout shift visible en `300 x 400`.
- Cierre nativo sigue sin procesos residuales.
- La documentacion final refleja el redisenio implementado.

## Verification

```powershell
npm test
npm run build
cargo check
npm run tauri dev
npm run tauri build
```

## Parent Plan Sync

- [ ] Actualizar `R8.4` y `R8.5`.
- [ ] Marcar P8 completo solo con evidencia real.
