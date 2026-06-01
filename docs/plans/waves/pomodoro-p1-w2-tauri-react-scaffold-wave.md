# Wave P1-W2 - Tauri React Scaffold

Date: 2026-06-01
Status: Done - Build Tools Environment Accepted
Wave ID: `P1-W2`
Source Phase: `P1`
Source Phase Plan: `docs/plans/pomodoro-p1-tooling-scaffold-plan.md`
Suggested Branch: `pomodoro/p1-w2-tauri-react-scaffold`
Suggested PR Title: `[P1-W2] Validate Tauri React TypeScript scaffold`

## Related Issues

- Epic: `N/A`
- Phase: `N/A`
- Execution: `N/A`

## Goal

Validar el scaffold Tauri + React + TypeScript + npm existente, revisar configuracion Tauri inicial y cerrar P1 sin introducir logica de producto.

## File Scope

- `package.json`
- `package-lock.json`
- `src/`
- `src-tauri/`
- `docs/engineering-readiness.md`

## Checklist

- [x] W2.1 Confirmar scaffold oficial en raiz.
- [x] W2.2 Ejecutar `npm run build`.
- [x] W2.3 Ejecutar `npm run tauri dev`.
- [x] W2.4 Revisar `src-tauri/capabilities/default.json`.
- [x] W2.5 Revisar `tauri.conf.json`.
- [x] W2.6 Documentar gaps: ventana 800x600, CSP null, entorno Tauri dev PowerShell.
- [x] W2.7 No avanzar a producto.

## Acceptance Criteria

- `npm run build` pasa.
- `npm run tauri dev` abre ventana base.
- No hay remote capabilities, updater, shell/open, filesystem amplio ni permisos no usados.
- Dependencias coinciden con template o estan justificadas.
- Gaps del scaffold quedan registrados antes de P2.

## Verification

```powershell
npm run build
npm run tauri dev
rg -n "https://|http://|youtube|iframe|cdn|script src|telemetry|updater" src src-tauri package.json
rg -n "capabilities|permissions|scope|fs:" src-tauri
```

## Parent Plan Sync

- [x] Actualizar `R1.2`.
- [x] Actualizar `R1.3`, `R1.4`.
- [x] Mantener readiness alineado.
- [x] Registrar final status.

## Final Evidence

- `npm run build`: passed.
- `npm run tauri dev` from plain PowerShell: failed before opening the window because the local MSVC/Windows SDK environment is incomplete.
- `npm run tauri dev` from the Build Tools environment documented in `docs/engineering-readiness.md`: passed for P1-W2. The command opened `target\debug\widget-pomodoro.exe`; process `widget-pomodoro` was detected and closed during smoke verification.
- `src-tauri/capabilities/default.json`: window `main`, `permissions: ["core:default"]`.
- `src-tauri/tauri.conf.json`: no updater, no shell/open, no filesystem, no remote capability configuration.
- Remote-content grep: only Tauri schema URL, localhost dev URL, and `Cargo.lock` registry metadata; no runtime UI remote content.
- Capability grep: only `src-tauri/capabilities/default.json` with `permissions: ["core:default"]`; `scopeguard` appears only as a Rust crate name in `Cargo.lock`.

Environment decision:

- `C:\Users\cinth\.cargo\bin` must be normalized into `PATH` or injected explicitly before Rust/Tauri commands.
- The documented Visual Studio Build Tools Developer Command Prompt path is accepted as the local Tauri development environment for P1 closure.
- Repairing Visual Studio Community / Windows SDK for plain PowerShell remains optional environment cleanup, not a blocker for P2.
