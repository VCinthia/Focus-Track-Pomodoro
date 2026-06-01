# Wave P1-W1 - Toolchain Readiness

Date: 2026-06-01
Status: Done - Environment Caveat Documented
Wave ID: `P1-W1`
Source Phase: `P1`
Source Phase Plan: `docs/plans/pomodoro-p1-tooling-scaffold-plan.md`
Suggested Branch: `pomodoro/p1-w1-toolchain-readiness`
Suggested PR Title: `[P1-W1] Validate Tauri toolchain readiness`

## Related Issues

- Epic: `N/A`
- Phase: `N/A`
- Execution: `N/A`

## Goal

Validar que la maquina y el repo pueden compilar Tauri, y actualizar readiness con evidencia real.

## File Scope

- `docs/engineering-readiness.md`
- `docs/security-baseline.md`
- `package.json`
- `src-tauri/`

## Checklist

- [x] W1.1 Ejecutar versiones Node/npm/Git/Rust/cargo.
- [x] W1.2 Confirmar que Git esta inicializado.
- [x] W1.3 Confirmar WebView2/VC tools si aplica.
- [x] W1.4 Actualizar readiness con evidencia.
- [x] W1.5 Verificar fuentes oficiales.

## Acceptance Criteria

- Toolchain queda documentado con versiones reales.
- Readiness refleja estado actual del repo.
- Security baseline queda aprobado como gate previo a producto.
- No se implementa logica Pomodoro.

## Verification

```powershell
node --version
npm --version
git --version
rustup --version
rustc --version
cargo --version
rg -n "Security Baseline|capabilities|permissions|scopes|fuentes oficiales" docs
```

## Parent Plan Sync

- [x] Actualizar `R1.1`.
- [x] Mantener phase plan alineado.
- [x] Registrar final status.

## Evidence

- `node --version`: `v24.14.0`
- `npm --version`: `11.13.0`
- `git --version`: `git version 2.54.0.windows.1`
- `rustup --version`: `rustup 1.29.0 (28d1352db 2026-03-05)` after prepending `C:\Users\cinth\.cargo\bin` to `PATH`.
- `rustc --version`: `rustc 1.96.0 (ac68faa20 2026-05-25)` after prepending `C:\Users\cinth\.cargo\bin` to `PATH`.
- `cargo --version`: `cargo 1.96.0 (30a34c682 2026-05-25)` after prepending `C:\Users\cinth\.cargo\bin` to `PATH`.
- WebView2 Runtime: `148.0.3967.96`
- Visual Studio Build Tools VC tools: `C:\Program Files (x86)\Microsoft Visual Studio\18\BuildTools`

Environment caveat:

- Rust binaries exist in `C:\Users\cinth\.cargo\bin`, but the current PowerShell session does not include that folder in `PATH`; plain `rustup`, `rustc` and `cargo` fail until the PATH is normalized.
- PowerShell normal still cannot compile Tauri because the local Visual Studio Community / Windows SDK install is incomplete. See `docs/engineering-readiness.md`.
