# Phase Plan P3 - UI, Ventana Y Assets Visuales

Date: 2026-06-01
Status: Done
Phase: `P3`
Source master plan: `docs/plans/pomodoro-master-plan.md`

## 1. Goal

Construir la experiencia visual compacta del widget, configurar ventana Tauri final fija y conectar controles de minimizar, cerrar y finalizar sesion con capabilities minimas.

## 2. Scope

### Included

- Pantallas `Starting`, `Inicio`, transicion, foco, descanso, completado y salida.
- Layout compacto `300 x 400`.
- Footer `CinthiaRV - 2026`.
- Assets visuales locales.
- Ventana Tauri fija y no redimensionable.
- Controles superiores.
- Bloqueo de contenido remoto.

### Excluded

- Audio real.
- Persistencia real.
- Historial avanzado.
- Permisos Tauri no relacionados con ventana/recursos locales.

## 3. Dependencies And Gates

- Depends on: P2 cerrado.
- Gate to open: flujo funcional testeado.
- Gate to close: UI cabe en `300 x 400`, no carga remoto y controles principales funcionan.

## 4. Checklist

- [x] R3.1 Organizar assets visuales
  Files:
  - `src/assets/`
  Acceptance:
  - Assets vienen del repo, diseno original o fuente oficial/documentada.
  - No se cargan assets desde URLs remotas.
  Verification:
  - `rg -n "https://|http://|cdn|iframe|script src" src`

- [x] R3.2 Implementar layout visual
  Files:
  - `src/App.tsx`
  - `src/features/`
  - `src/styles/`
  Acceptance:
  - Pantallas MVP renderizan en `300 x 400`.
  - Texto no se superpone.
  - Footer visible usa `CinthiaRV - 2026`.
  Verification:
  - `npm run build`

- [x] R3.3 Configurar ventana Tauri fija
  Files:
  - `src-tauri/tauri.conf.json`
  Acceptance:
  - Ventana final `300 x 400`.
  - No redimensionable.
  - No remote capability.
  Verification:
  - `rg -n "width|height|resizable|capabilities|permissions|scope" src-tauri`

- [x] R3.4 Conectar controles de ventana
  Files:
  - `src/features/windowControls/`
  - `src-tauri/`
  Acceptance:
  - Minimizar no pausa.
  - Finalizar sesion no cierra app.
  - Cerrar canaliza interrupcion si aplica.
  - No requiere shell/open, dialog, network, updater ni filesystem amplio.
  Verification:
  - `npm run build`
  - `rg -n "shell|dialog|updater|fs:" src-tauri`

  Evidence:
  - `@tauri-apps/api` is used for official window minimize, close, and close-request APIs.
  - No shell/open, dialog, updater, broad filesystem, custom native command, or extra capability was added.
  - Browser smoke at `300 x 400` verified minimize, end session, close path, footer visibility, and no viewport overflow.

## 5. Exit Criteria

- UI compacta renderiza.
- Ventana final fija.
- Footer correcto.
- Assets locales.
- Sin runtime remoto.

## 6. Wave Split

- `docs/plans/waves/pomodoro-p3-w1-visual-assets-layout-wave.md`
- `docs/plans/waves/pomodoro-p3-w2-window-controls-wave.md`
