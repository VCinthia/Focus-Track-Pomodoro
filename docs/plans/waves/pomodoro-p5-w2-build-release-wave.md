# Wave P5-W2 - Build And Release

Date: 2026-06-01
Status: Done
Wave ID: `P5-W2`
Source Phase: `P5`
Source Phase Plan: `docs/plans/pomodoro-p5-verification-release-plan.md`
Suggested Branch: `pomodoro/p5-w2-build-release`
Suggested PR Title: `[P5-W2] Build and document MVP release`

## Related Issues

- Epic: `N/A`
- Phase: `N/A`
- Execution: `N/A`

## Goal

Generar build Tauri final del MVP y sincronizar documentacion con evidencia real.

## File Scope

- `src-tauri/`
- `package.json`
- `docs/`

## Checklist

- [x] W2.1 Ejecutar smoke manual final.
- [x] W2.2 Ejecutar `npm run tauri build`.
- [x] W2.3 Localizar artefacto generado.
- [x] W2.4 Actualizar docs con evidencia y riesgos.
- [x] W2.5 Confirmar updater automatico deshabilitado.
- [x] W2.6 Registrar code signing como futuro si se distribuye.

## Acceptance Criteria

- Build final pasa.
- Artefacto verificable existe.
- No hay updater automatico ni contenido remoto.
- Capabilities/permissions/scopes documentados.
- Docs finales reflejan estado real.

## Verification

```powershell
npm run build
npm run tauri build
rg -n "updater|https://|http://|youtube|iframe|cdn|script src|telemetry" src src-tauri package.json
rg -n "capabilities|permissions|scope|fs:" src-tauri
```

## Results

Completed: 2026-06-02

- `npm test` pasa: 11 archivos de test, 45 tests.
- `npm run tauri build` pasa desde Build Tools con `cmd.exe /v:on`, Rust en `PATH` y ScopeCppSDK inyectado en `INCLUDE`.
- La primera ejecucion de `npm run tauri build` fallo por entorno: `%SCOPE%` quedo literal en `INCLUDE` y `cl.exe` uso el Windows SDK incompleto. Se corrigio el comando con delayed expansion y rutas de ScopeCppSDK.
- `npm run tauri build` ejecuta `npm run build`, compila Rust release y genera artefactos MSI y NSIS.
- Artefactos generados:
  - `src-tauri/target/release/widget-pomodoro.exe` - 126,469,120 bytes.
  - `src-tauri/target/release/bundle/msi/Widget Pomodoro_0.1.0_x64_en-US.msi` - 120,913,920 bytes.
  - `src-tauri/target/release/bundle/nsis/Widget Pomodoro_0.1.0_x64-setup.exe` - 121,023,293 bytes.
- Smoke release: `widget-pomodoro.exe` abre con titulo `Widget Pomodoro`, responde y queda sin procesos residuales luego de cerrar la verificacion.
- Smoke Tauri dev: `npm run tauri dev` abre `target/debug/widget-pomodoro.exe` desde Build Tools y queda sin procesos residuales luego de cerrar la verificacion.
- Remote-content grep sin `Cargo.lock` solo reporta `tauri.conf.json` schema Tauri y `devUrl` localhost; no hay YouTube, iframes, CDNs, scripts remotos, telemetria ni updater runtime.
- Capability/filesystem grep reporta solo `permissions: ["core:default"]`; no hay `fs:` ni scopes home/downloads/desktop/documents.
- `npm run tauri build` descarga tooling de bundling MSI/NSIS desde fuentes Tauri/Wix verificadas por hash durante build. Esto no agrega contenido remoto al runtime de la app.
- Updater automatico no esta configurado ni habilitado.
- Code signing queda fuera del MVP local y debe revisarse antes de distribucion externa.

## Parent Plan Sync

- [x] Actualizar `R5.3`, `R5.4`, `R5.5`.
- [x] Mantener phase plan alineado.
- [x] Registrar final status.
