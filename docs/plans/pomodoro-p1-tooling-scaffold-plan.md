# Phase Plan P1 - Tooling Y Scaffold

Date: 2026-06-01
Status: Done - Build Tools Environment Accepted
Phase: `P1`
Source master plan: `docs/plans/pomodoro-master-plan.md`

## 1. Goal

Validar toolchain y cerrar el scaffold Tauri + React + TypeScript + npm existente en la raiz, sin avanzar a logica de producto hasta confirmar build/dev, readiness y security baseline.

## 2. Scope

### Included

- Validar Node/npm/Git/Rust/cargo.
- Confirmar estado actual de scaffold.
- Validar `npm run build`.
- Validar `npm run tauri dev`.
- Revisar `src-tauri/capabilities/`.
- Revisar `tauri.conf.json`.
- Restaurar documentacion perdida.

### Excluded

- Logica Pomodoro.
- UI final.
- Audio real.
- Persistencia.
- Updater.
- Filesystem amplio.

## 3. Dependencies And Gates

- Gate to open phase: docs restaurados y aceptados.
- Gate to close phase: build/dev pasan y scaffold respeta baseline inicial.

## 4. Checklist

- [x] R1.1 Validar toolchain
  Files:
  - `docs/engineering-readiness.md`
  Acceptance:
  - Versiones Node/npm/Git/Rust/cargo documentadas.
  - WebView2 y VC tools validados si aplican.
  Verification:
  - `node --version`
  - `npm --version`
  - `git --version`
  - `rustup --version`
  - `rustc --version`
  - `cargo --version`

- [x] R1.2 Validar scaffold existente
  Files:
  - `package.json`
  - `src/`
  - `src-tauri/`
  Acceptance:
  - App usa Tauri + React + TypeScript + npm.
  - No se agregan dependencias fuera del template sin justificacion.
  Verification:
  - `npm run build`
  - `npm run tauri dev`

- [x] R1.3 Revisar configuracion Tauri inicial
  Files:
  - `src-tauri/tauri.conf.json`
  - `src-tauri/capabilities/default.json`
  Acceptance:
  - No hay remote capabilities.
  - No hay updater automatico.
  - No hay filesystem amplio.
  - `security.csp` queda revisado.
  Verification:
  - `rg -n "capabilities|permissions|scope|fs:|updater|shell|dialog" src-tauri`

- [x] R1.4 Sincronizar readiness
  Files:
  - `docs/engineering-readiness.md`
  Acceptance:
  - Estado real del repo queda reflejado.
  - Gaps restantes quedan documentados.
  Verification:
  - `rg "Status:|Gates Before P2|Current Repository State" docs/engineering-readiness.md`

## 5. Exit Criteria

- Toolchain basico validado.
- Scaffold existente validado.
- Readiness actualizado con evidencia.
- Security baseline referenciado.
- P2 puede empezar sin incertidumbre de entorno.

Estado actual:

- `npm run build` pasa.
- La configuracion Tauri inicial no habilita remote capabilities, updater, shell/open, dialog, filesystem amplio ni permisos no usados.
- `src-tauri/capabilities/default.json` usa solo `core:default` para ventana `main`.
- `security.csp = null` queda revisado como gap temporal de scaffold.
- Rust esta instalado en `C:\Users\cinth\.cargo\bin`, pero esa carpeta no esta en el `PATH` de la sesion PowerShell actual.
- `npm run tauri dev` falla desde PowerShell normal por entorno MSVC/Windows SDK incompleto.
- `npm run tauri dev` abre la ventana base desde el entorno Build Tools documentado en `docs/engineering-readiness.md`.
- El entorno Build Tools documentado queda aceptado como requisito local para comandos Tauri mientras PowerShell normal siga sin MSVC/Windows SDK completo.
- P1 queda cerrado y P2 puede empezar sin cambios de logica de producto en esta phase.

## 6. Wave Split

- `docs/plans/waves/pomodoro-p1-w1-toolchain-readiness-wave.md`
- `docs/plans/waves/pomodoro-p1-w2-tauri-react-scaffold-wave.md`
