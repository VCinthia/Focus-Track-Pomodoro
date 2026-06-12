# Wave P9-W4 - App Identity Polish

Status: Done
Phase: `P9`
Branch: `codex/p9-w4-app-identity-polish`
Date: 2026-06-10

## Goal

Replace the visible distribution identity that still looked like scaffold output: move from `Widget Pomodoro` / `widget-pomodoro.exe` / default Tauri icon to `Focus Track` / `focus-track.exe` / a project-owned icon.

## Scope

Included:

- Change Tauri `productName` and window title to `Focus Track`.
- Rename npm and Rust package identities to `focus-track` so the release binary is `focus-track.exe`.
- Keep `identifier = com.cinthiarv.widgetpomodoro` to preserve upgrade/storage continuity.
- Keep `widget-pomodoro.session-log.v1` storage key to avoid losing existing local session data.
- Bump version to `0.1.1` because product identity and installer-visible assets changed.
- Add a tracked SVG icon source and regenerate Tauri desktop/Appx icon assets.
- Update distribution documentation and verification evidence.

Excluded:

- Emoji in the executable filename. Cargo and Windows tooling are safer with ASCII binary names.
- Internet icon search or third-party icon libraries. The app now uses a project-owned icon to avoid licensing ambiguity and generic branding.
- Runtime UI flow changes.
- Code signing with a real certificate.

## Icon Decision

The provided full-frame images are useful visual references, but they carry too much detail for Windows icon sizes such as 16px and 32px. P9-W4 uses a simplified icon derived from the project's colors and concepts:

- rounded cream/blue tile;
- blue focus track arrows;
- pink center clock/focus mark;
- small gold sparkle accent.

The source lived at `resources/app-icon-source.svg` during P9-W4; P9-W5 later replaced it with the key illustration source at `resources/img/key.jpg` and normalized PNG at `resources/app-icon-source.png`.

## Acceptance Criteria

- Release executable is `focus-track.exe`.
- Installer artifacts use `Focus Track_0.1.1...` names.
- Installed app displays `Focus Track` in Windows app surfaces.
- App window still renders the app-owned `✨ Focus Track` titlebar.
- New icon replaces the default Tauri icon in the release exe and installed app.
- Tests, web build and Tauri release build pass.

## Verification

- `cargo check --manifest-path src-tauri\Cargo.toml`: passed.
- `npm test`: passed, 14 test files and 59 tests.
- `npm run build`: passed.
- `npm run tauri build`: passed and generated:
  - `src-tauri\target\release\focus-track.exe`
  - `src-tauri\target\release\bundle\msi\Focus Track_0.1.1_x64_en-US.msi`
  - `src-tauri\target\release\bundle\nsis\Focus Track_0.1.1_x64-setup.exe`
- NSIS install/update: `Focus Track_0.1.1_x64-setup.exe /S` exited `0`.
- Old installed `Widget Pomodoro 0.1.0` was removed with its uninstaller after `Focus Track 0.1.1` was installed.
- Old generated `widget-pomodoro.exe` release/debug artifacts and broken Start Menu shortcut were removed.
- Start Menu now reports only `Focus Track` for the installed app.
- Installed app smoke: launched `C:\Users\cinth\AppData\Local\Focus Track\focus-track.exe`, rendered the app-owned `✨ Focus Track` titlebar and selector, showed the new icon in the taskbar, then closed without residual `focus-track` or `widget-pomodoro` processes.
- Smoke screenshot:
  - `C:\Users\cinth\AppData\Local\Temp\focus-track-installed-smoke.png`

## Result

The final local app identity is `Focus Track` with `focus-track.exe` and a project-owned icon. The Windows app listing no longer shows the old installed `Widget Pomodoro` entry.

P9-W5 supersedes only the icon artwork; the P9-W4 app identity decision remains unchanged.
