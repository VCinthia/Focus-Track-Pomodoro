# Wave P8-W4 - PDF Faithful UI Fix

Date: 2026-06-05
Status: Verified
Wave ID: `P8-W4`
Source Phase: `P8`
Suggested Branch: `codex/p8-w4-pdf-faithful-ui-fix`

## Goal

Corregir la divergencia visual detectada contra los PDFs Figma locales.

## Scope

- Usar assets locales extraidos desde `resources/figma/*.pdf`.
- Quitar la `x` interna agregada por la app; el cierre queda en el marco nativo.
- Reemplazar controles de texto por iconos circulares como en Figma.
- Mantener las acciones existentes con labels accesibles.

## Evidence

- `npm test`: passed, 12 test files and 52 tests.
- `npm run build`: passed.
- Browser visual smoke at `300 x 400`: selector and focus 15 render without internal `x`, without visible text buttons `Complete`, `Pause`, `Resume`, `Stop`, `Back` or `Next`, and without overflow.
- `npm run tauri build`: passed and regenerated release exe, MSI and NSIS.
- Figma hero assets generated locally from the canonical PDFs under `resources/figma/`.

## Notes

- The local PDFs remain the canonical design source.
- `resources/figma-assets/` contains derived runtime image crops from those PDFs.
- The runtime keeps dynamic timer, progress, session count and accessible controls instead of embedding entire static PDF frames.
