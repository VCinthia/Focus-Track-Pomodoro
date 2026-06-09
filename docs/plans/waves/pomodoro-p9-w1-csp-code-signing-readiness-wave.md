# Wave P9-W1 - CSP And Code Signing Readiness

Date: 2026-06-09
Status: Verified
Wave ID: `P9-W1`
Source Phase: `P9`
Source Phase Plan: `docs/plans/pomodoro-p9-distribution-hardening-plan.md`
Base Branch: `codex/p8-w7-app-owned-titlebar`
Branch: `codex/p9-w1-distribution-hardening`

## Goal

Harden distribution readiness before formal external delivery by enabling a strict packaged CSP and documenting the code-signing boundary without committing signing material.

## Delegation Note

This wave was initially delegated to an agent branch. The delegated agent did not return output before shutdown, so the orchestrator completed the wave locally on `codex/p9-w1-distribution-hardening` and reviewed the resulting diff before commit.

## Scope

- Replace `security.csp = null` in `src-tauri/tauri.conf.json`.
- Add a production CSP that is local-only and Tauri IPC-aware.
- Add a separate development CSP for Vite localhost/HMR.
- Update static security tests to require a non-null strict production CSP.
- Document P9, P9-W1, ADR 0006 and related status in app, readiness, PRD, master plan and security baseline docs.
- Regenerate Tauri release artifacts.

## Out Of Scope

- Real Windows code signing.
- Committing certificates, PFX files, passwords, private keys or signing secrets.
- Enabling updater, telemetry, crash reporting, shell/dialog/filesystem/network permissions or remote content.
- Visual or flow changes from P8.
- Tracking the user-owned `resources/figma/piezas graficas.*` files.

## Checklist

- [x] W9.1.1 Create P9 phase plan and P9-W1 wave plan.
- [x] W9.1.2 Add ADR for CSP and code-signing boundary.
- [x] W9.1.3 Configure strict production CSP and dev CSP.
- [x] W9.1.4 Update security baseline tests.
- [x] W9.1.5 Sync master plan, readiness, PRD and app docs.
- [x] W9.1.6 Run tests, web build and security greps.
- [x] W9.1.7 Run Tauri release build and release smoke.
- [x] W9.1.8 Review final diff and commit.

## Acceptance Criteria

- Packaged Tauri builds no longer have `security.csp = null`.
- Production CSP permits only local UI/assets and Tauri IPC.
- Development CSP is explicit and limited to Vite localhost/HMR.
- Static tests fail if production CSP is missing, null, inline-script based or eval-based.
- Code signing is documented as a formal distribution requirement, not implemented with fake repo secrets.
- No broad filesystem, shell, dialog, updater, telemetry or remote runtime content is introduced.
- Release executable, MSI and NSIS are regenerated.

## Verification

```powershell
npm test
npm run build
rg -n "https://|http://|youtube|iframe|cdn|script src|telemetry|updater" src src-tauri package.json -g "!src-tauri/Cargo.lock"
rg -n "capabilities|permissions|scope|fs:" src-tauri
cmd /d /v:on /c "call \"C:\Program Files (x86)\Microsoft Visual Studio\18\BuildTools\Common7\Tools\VsDevCmd.bat\" -arch=x64 -host_arch=x64 && set \"PATH=!USERPROFILE!\.cargo\bin;!PATH!\" && set \"SCOPE=C:\Program Files\Microsoft Visual Studio\18\Community\SDK\ScopeCppSDK\vc15\SDK\" && set \"INCLUDE=!SCOPE!\include\shared;!SCOPE!\include\um;!SCOPE!\include\ucrt;!INCLUDE!\" && npm run tauri build"
```

Release smoke:

- Launch `src-tauri/target/release/widget-pomodoro.exe`.
- Confirm the app-owned titlebar and selector render under packaged CSP.
- Close through the app-owned `x`.
- Confirm no residual `widget-pomodoro` process remains.

## Parent Plan Sync

- [x] Update `docs/plans/pomodoro-p9-distribution-hardening-plan.md`.
- [x] Update `docs/plans/pomodoro-master-plan.md`.
- [x] Update PRD, app docs, readiness and security baseline.

## Evidence

- `npm test`: passed, 14 test files and 59 tests.
- `npm run build`: passed.
- URL grep outside `src-tauri/Cargo.lock` reports only the Tauri schema, `devUrl` localhost and documented CSP-local sources (`asset.localhost`, `ipc.localhost`, Vite localhost/HMR); no remote runtime source appears in `src`.
- Capability/filesystem grep reports only existing `core:window` permissions and `scopeguard` in `Cargo.lock`; no `fs:` or broad filesystem scope was added.
- `npm run tauri build`: passed from the documented Build Tools environment and regenerated release exe, MSI and NSIS.
- Release desktop smoke: `src-tauri/target/release/widget-pomodoro.exe` opened with app-owned `✨ Focus Track`, rendered the selector under packaged CSP, closed through the app-owned `x`, exited with code `0` and left no residual `widget-pomodoro` process.
