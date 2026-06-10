# Wave P9-W3 - Environment And Installed App Validation

Status: Done
Phase: `P9`
Branch: `codex/p9-w3-environment-validation`
Date: 2026-06-10

## Goal

Close the optional local cleanup that remained after P9-W2: validate that the repaired Visual Studio/Windows SDK environment can build Tauri from plain PowerShell, regenerate release artifacts and update the locally installed desktop app.

## Context

Before this wave, Tauri desktop commands required a documented Build Tools/`VsDevCmd` workaround because the Windows SDK installation was incomplete. The user repaired the local environment by reinstalling Visual Studio Community 2026 stable and Insiders and cleaning the stale Windows SDK MSI state.

The project was already complete on `main` at `83f61e7 Define P9 code signing path`; the only untracked files were user-owned Figma references:

- `resources/figma/piezas graficas.docx`
- `resources/figma/piezas graficas.pdf`

Those files remain untracked and are not part of this wave.

## Scope

Included:

- Verify Git state and installed Visual Studio instances.
- Verify Rust/Tauri can compile from plain PowerShell.
- Run the standard project checks.
- Regenerate release exe, MSI and NSIS with `npm run tauri build`.
- Update the installed local app from the regenerated NSIS installer.
- Update documentation so the Build Tools command is no longer described as the required path.

Excluded:

- Code or UI changes.
- Asset changes.
- Code signing with a real certificate.
- CI/CD or store distribution.

## Implementation Notes

- `vswhere` reports Visual Studio Community 2026 stable and Visual Studio Community 2026 Insiders as complete and launchable.
- `cl`, `link` and `signtool` are still not expected in a generic PowerShell PATH; direct use of those tools should happen from Developer PowerShell.
- Tauri/Rust build discovery now resolves the Visual Studio toolchain without manually calling `VsDevCmd`.
- The installed app at `%LOCALAPPDATA%\Widget Pomodoro\widget-pomodoro.exe` was older than the regenerated release exe and was updated with the NSIS installer.

## Verification

- `git status --short --branch`: `main` clean except the two untracked user Figma files before the P9-W3 documentation branch was created.
- `cargo check --manifest-path src-tauri\Cargo.toml`: passed from plain PowerShell.
- `npm test`: passed, 14 test files and 59 tests.
- `npm run build`: passed.
- `npm run tauri build`: passed from plain PowerShell and regenerated:
  - `src-tauri\target\release\widget-pomodoro.exe`
  - `src-tauri\target\release\bundle\msi\Widget Pomodoro_0.1.0_x64_en-US.msi`
  - `src-tauri\target\release\bundle\nsis\Widget Pomodoro_0.1.0_x64-setup.exe`
- NSIS update: `Widget Pomodoro_0.1.0_x64-setup.exe /S` exited `0`.
- Installed exe after update:
  - `C:\Users\cinth\AppData\Local\Widget Pomodoro\widget-pomodoro.exe`
  - 137092608 bytes
  - last write time `2026-06-10 17:04:04`
- Installed app smoke: launched the installed exe, rendered `✨ Focus Track`, selector and footer, then closed without leaving a residual `widget-pomodoro` process.
- Smoke screenshot:
  - `C:\Users\cinth\AppData\Local\Temp\pomodoro-installed-current-smoke.png`

## Result

The local environment cleanup is no longer pending. Plain PowerShell can build the Tauri release, and the installed desktop app now matches the regenerated release build.

Remaining formal distribution work is limited to acquiring a Windows code-signing certificate or provider and producing signed exe, MSI and NSIS artifacts.
