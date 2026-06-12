# Wave P9-W6 - Rounded Key Icon

Status: Done
Phase: `P9`
Branch: `codex/p9-w6-rounded-key-icon`
Date: 2026-06-12

## Goal

Keep the P9-W5 key illustration icon, but soften the app icon shape by rounding the image corners instead of shipping a fully square tile.

## Scope

Included:

- Regenerate `resources/app-icon-source.png` from `resources/img/key.jpg` as a `1024 x 1024` PNG with transparent rounded corners.
- Keep cover-centered scaling so the key remains centered and readable at `32 x 32`.
- Regenerate Tauri desktop/Appx icons under `src-tauri/icons/`.
- Bump the app version to `0.1.3` so installers can refresh the installed icon asset.
- Update distribution and readiness documentation.

Excluded:

- Product rename changes. `Focus Track` remains the distributed app name.
- Binary rename changes. The release executable remains `focus-track.exe`.
- Runtime UI flow changes.
- Code signing with a real certificate.

## Icon Decision

P9-W6 keeps the same source artwork from P9-W5 and changes only the icon mask:

- original source: `resources/img/key.jpg`;
- normalized rounded source: `resources/app-icon-source.png`;
- generated Tauri icons: `src-tauri/icons/*`;
- corner radius: `210px` on a `1024 x 1024` canvas.

The rounded corners use alpha transparency so Windows can render the icon as a softened tile instead of a hard square.

## Acceptance Criteria

- `resources/app-icon-source.png` has transparent rounded corners.
- `src-tauri/icons/32x32.png` displays the key illustration centered with rounded corners.
- `icon.ico`, `icon.icns`, `icon.png` and Appx icon PNGs are regenerated from the rounded source.
- Release executable remains `focus-track.exe`.
- Installer artifacts use `Focus Track_0.1.3...` names.
- Tests, web build and Tauri release build pass.

## Verification

- Rounded normalized PNG generated: `1024 x 1024`, cover-centered draw rect `0,-10,1024,1043`, corner radius `210`.
- Manual visual check:
  - `resources/app-icon-source.png`
  - `src-tauri/icons/32x32.png`
- `cargo check --manifest-path src-tauri\Cargo.toml`: passed.
- `npm test`: passed, 14 test files and 59 tests.
- `npm run build`: passed.
- `npm run tauri build`: passed and generated:
  - `src-tauri\target\release\focus-track.exe`
  - `src-tauri\target\release\bundle\msi\Focus Track_0.1.3_x64_en-US.msi`
  - `src-tauri\target\release\bundle\nsis\Focus Track_0.1.3_x64-setup.exe`
- NSIS install/update: `Focus Track_0.1.3_x64-setup.exe /S` exited `0`.
- Installed app smoke: launched `C:\Users\cinth\AppData\Local\Focus Track\focus-track.exe`, Start Menu reported `Focus Track <com.cinthiarv.widgetpomodoro>`, the app closed cleanly and no residual `focus-track` or `widget-pomodoro` processes remained.

## Result

The active Focus Track icon keeps the user-provided key artwork and now uses rounded transparent corners. The local installed app has been updated to version `0.1.3`.
