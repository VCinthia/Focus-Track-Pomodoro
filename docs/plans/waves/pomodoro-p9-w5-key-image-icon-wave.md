# Wave P9-W5 - Key Image Icon

Status: Done
Phase: `P9`
Branch: `codex/p9-w5-key-image-icon`
Date: 2026-06-12

## Goal

Replace the P9-W4 generated abstract icon with the user-provided key illustration at `resources/img/key.jpg`, keeping the app identity as `Focus Track` and preserving the `focus-track.exe` binary name.

## Scope

Included:

- Track the manually cropped source image at `resources/img/key.jpg`.
- Generate a square `1024 x 1024` icon source at `resources/app-icon-source.png`.
- Use cover-centered scaling so the key illustration fills the square without deformation and stays centered at `32 x 32`.
- Regenerate Tauri desktop/Appx icons under `src-tauri/icons/`.
- Remove the previous SVG icon source because it is no longer the active icon source.
- Bump the app version to `0.1.2` so installers can distinguish this icon refresh from P9-W4.
- Update distribution and readiness documentation.

Excluded:

- Runtime UI flow changes.
- Product rename changes. `Focus Track` remains the distributed app name.
- Emoji in executable or installer filenames.
- Code signing with a real certificate.

## Icon Decision

The active icon now uses the manually cropped key artwork supplied by the user:

- original source: `resources/img/key.jpg`;
- normalized source: `resources/app-icon-source.png`;
- generated Tauri icons: `src-tauri/icons/*`.

The normalized PNG is generated as a square image using cover-centered scaling. This avoids the inner edge that appeared when the nearly-square JPG was simply padded, while keeping the key centered and legible at `32 x 32`.

## Acceptance Criteria

- `src-tauri/icons/32x32.png` displays the key illustration centered.
- `icon.ico`, `icon.icns`, `icon.png` and Appx icon PNGs are regenerated from the key source.
- Release executable remains `focus-track.exe`.
- Installer artifacts use `Focus Track_0.1.2...` names.
- Tests, web build and Tauri release build pass.

## Verification

- Source JPG inspected: `381 x 388`.
- Normalized PNG generated: `1024 x 1024`, cover-centered draw rect `0,-10,1024,1043`.
- Manual visual check:
  - `resources/app-icon-source.png`
  - `src-tauri/icons/32x32.png`
  - `src-tauri/icons/icon.png`
- `cargo check --manifest-path src-tauri\Cargo.toml`: passed.
- `npm test`: passed, 14 test files and 59 tests.
- `npm run build`: passed.
- `npm run tauri build`: passed and generated:
  - `src-tauri\target\release\focus-track.exe`
  - `src-tauri\target\release\bundle\msi\Focus Track_0.1.2_x64_en-US.msi`
  - `src-tauri\target\release\bundle\nsis\Focus Track_0.1.2_x64-setup.exe`
- NSIS install/update: `Focus Track_0.1.2_x64-setup.exe /S` exited `0`.
- Installed app smoke: launched `C:\Users\cinth\AppData\Local\Focus Track\focus-track.exe`, Start Menu reported `Focus Track <com.cinthiarv.widgetpomodoro>`, the app closed cleanly and no residual `focus-track` or `widget-pomodoro` processes remained.

## Result

The active Focus Track icon is now based on the user-provided key illustration instead of the P9-W4 abstract SVG icon. The local installed app has been updated to version `0.1.2`.

P9-W6 later keeps this artwork and supersedes only the hard square mask with rounded transparent corners.
