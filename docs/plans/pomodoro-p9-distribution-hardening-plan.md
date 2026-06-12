# Phase Plan P9 - Distribution Hardening

Date: 2026-06-12
Status: P9-W6 Verified - Certificate Pending
Phase: `P9`
Source master plan: `docs/plans/pomodoro-master-plan.md`
Source security baseline: `docs/security-baseline.md`
Source ADR: `docs/adr/0006-distribution-hardening.md`

## 1. Goal

Cerrar el primer hardening de distribucion formal para Widget Pomodoro sin ampliar el alcance runtime: CSP estricta para builds Tauri empaquetadas y readiness de firma de codigo documentado.

## 2. Scope

### Included

- Reemplazar `security.csp = null` por una CSP de produccion local-only.
- Agregar `devCsp` separado para mantener usable `npm run tauri dev` con Vite en `localhost:1420`.
- Actualizar security baseline, readiness, PRD, app docs y master plan.
- Documentar code signing como requisito de distribucion formal, sin commitear certificados ni secretos.
- Definir la ruta real de code signing para Windows, incluyendo certificado, config Tauri local/CI y verificacion.
- Ampliar tests estaticos para evitar regresar a CSP nula.
- Regenerar build release Tauri.
- Validar el entorno local reparado, la build release desde PowerShell normal y la instalacion local NSIS.
- Pulir identidad distribuida: producto `Focus Track`, binario `focus-track.exe`, version `0.1.1` e icono propio.
- Reemplazar el icono abstracto por la imagen de llave provista por la usuaria, version `0.1.2`.
- Redondear bordes del icono de llave, version `0.1.3`.

### Excluded

- Compra, provisionamiento o instalacion de certificado.
- Firma real de exe/MSI/NSIS hasta que exista certificado o proveedor de firma.
- Secrets management, CI/CD o store distribution.
- Updater automatico.
- Nuevos permisos Tauri de filesystem, shell, dialog, network o updater.
- Cambios visuales o de flujo P8.

## 3. Dependencies And Gates

- Depends on: P8-W7 cerrado con app-owned titlebar y release smoke.
- Gate to open P9-W1: repo limpio salvo fuentes Figma no trackeadas del usuario.
- Gate to close P9-W1: tests, web build, greps security-first, Tauri release build y release smoke pasan.

## 4. Checklist

- [x] R9.1 Crear plan P9, wave P9-W1 y ADR de hardening.
  Files:
  - `docs/plans/pomodoro-p9-distribution-hardening-plan.md`
  - `docs/plans/waves/pomodoro-p9-w1-csp-code-signing-readiness-wave.md`
  - `docs/adr/0006-distribution-hardening.md`
  Acceptance:
  - La fase define limites claros entre CSP implementada y firma pendiente.
  Verification:
  - Revision documental.
  Evidence:
  - P9-W1 agrega esta fase, ADR 0006 y la wave `pomodoro-p9-w1-csp-code-signing-readiness-wave.md`.

- [x] R9.2 Endurecer CSP Tauri.
  Files:
  - `src-tauri/tauri.conf.json`
  - `src/domain/security/securityBaseline.test.ts`
  Acceptance:
  - Build empaquetado no usa `security.csp = null`.
  - Produccion permite solo fuentes locales, Tauri IPC y asset protocol local.
  - Dev mantiene solo localhost/HMR requerido.
  Verification:
  - `npm test`
  - `npm run build`
  Evidence:
  - P9-W1 agrega CSP de produccion y `devCsp`, y un test que falla si la CSP vuelve a null o agrega inline/eval en produccion.
  - `npm test`: passed, 14 test files and 59 tests.
  - `npm run build`: passed.
  - `npm run tauri build`: passed and regenerated release exe, MSI and NSIS.
  - Release desktop smoke opened the packaged app under CSP, rendered the selector and closed through the app-owned `x` with no residual process.

- [x] R9.3 Definir code signing real.
  Files:
  - `.gitignore`
  - `docs/distribution-code-signing.md`
  - `docs/plans/waves/pomodoro-p9-w2-code-signing-definition-wave.md`
  Acceptance:
  - La decision de certificado y proveedor queda documentada.
  - Private key, password y secrets quedan fuera de Git.
  - La config Tauri de firma queda definida como override local/CI no versionado.
  - La verificacion cubre exe, MSI y NSIS con SignTool.
  Verification:
  - `npm test`
  - `git diff --check`
  - `rg -n "pfx|p12|pvk|private key|certificateThumbprint|signCommand|signtool|timestampUrl" docs .gitignore src-tauri/tauri.conf.json`
  Evidence:
  - P9-W2 define `docs/distribution-code-signing.md` y agrega guardrails de `.gitignore`.

- [ ] R9.4 Firmar artefactos de distribucion.
  Files:
  - `src-tauri/tauri.windows.conf.json` generado local/CI y no versionado
  - release exe, MSI y NSIS
  Acceptance:
  - Existe certificado Windows valido o proveedor cloud signing.
  - `npm run tauri build` produce artefactos firmados.
  - `signtool verify /pa /v` pasa para exe, MSI y NSIS.
  Verification:
  - Verificacion manual de firma del artefacto generado.
  Evidence:
  - Pendiente por requerir certificado o proveedor de firma.

- [x] R9.5 Validar entorno local e instalacion actual.
  Files:
  - `docs/plans/waves/pomodoro-p9-w3-environment-validation-wave.md`
  - `docs/engineering-readiness.md`
  Acceptance:
  - PowerShell normal puede compilar Tauri despues de reparar Visual Studio/Windows SDK.
  - Release exe, MSI y NSIS se regeneran sin `VsDevCmd`.
  - La app instalada se actualiza desde el NSIS generado.
  Verification:
  - `cargo check --manifest-path src-tauri\Cargo.toml`
  - `npm test`
  - `npm run build`
  - `npm run tauri build`
  - NSIS silent install/update
  - Installed app smoke
  Evidence:
  - P9-W3 valida `npm run tauri build` desde PowerShell normal y actualiza `%LOCALAPPDATA%\Widget Pomodoro\widget-pomodoro.exe`.

- [x] R9.6 Pulir identidad de app distribuida.
  Files:
  - `src-tauri/tauri.conf.json`
  - `src-tauri/Cargo.toml`
  - `package.json`
  - `package-lock.json`
  - `resources/app-icon-source.svg` (fuente historica P9-W4, supersedida en P9-W5)
  - `src-tauri/icons/*`
  - `docs/plans/waves/pomodoro-p9-w4-app-identity-polish-wave.md`
  Acceptance:
  - El producto se llama `Focus Track`.
  - El binario release se llama `focus-track.exe`; no se usa emoji en el nombre de archivo por compatibilidad con Cargo/Windows tooling.
  - La version sube a `0.1.1` para que el instalador trate el rename/icon como actualizacion real.
  - El icono default de Tauri queda reemplazado por un icono propio legible en 32px.
  - El `identifier` se conserva para continuidad de upgrade/storage.
  Verification:
  - `npm test`
  - `npm run build`
  - `cargo check --manifest-path src-tauri\Cargo.toml`
  - `npm run tauri build`
  - Installed app smoke
  Evidence:
  - P9-W4 genera iconos desde `resources/app-icon-source.svg` y cambia metadata de distribucion a `Focus Track`; P9-W5 supersede solo el arte visual del icono.

- [x] R9.7 Aplicar icono final de llave.
  Files:
  - `resources/img/key.jpg`
  - `resources/app-icon-source.png`
  - `src-tauri/icons/*`
  - `src-tauri/tauri.conf.json`
  - `src-tauri/Cargo.toml`
  - `package.json`
  - `package-lock.json`
  - `docs/plans/waves/pomodoro-p9-w5-key-image-icon-wave.md`
  Acceptance:
  - El icono distribuido usa la ilustracion de llave provista por la usuaria.
  - La fuente normalizada es cuadrada `1024 x 1024` y mantiene la llave centrada en `32 x 32`.
  - La version sube a `0.1.2` para diferenciar instaladores y refrescar assets instalados.
  - El producto sigue siendo `Focus Track` y el binario sigue siendo `focus-track.exe`.
  Verification:
  - `cargo check --manifest-path src-tauri\Cargo.toml`
  - `npm test`
  - `npm run build`
  - `npm run tauri build`
  Evidence:
  - P9-W5 genera iconos desde `resources/app-icon-source.png`, derivado de `resources/img/key.jpg`.

- [x] R9.8 Redondear icono final de llave.
  Files:
  - `resources/app-icon-source.png`
  - `src-tauri/icons/*`
  - `src-tauri/tauri.conf.json`
  - `src-tauri/Cargo.toml`
  - `package.json`
  - `package-lock.json`
  - `docs/plans/waves/pomodoro-p9-w6-rounded-key-icon-wave.md`
  Acceptance:
  - El icono mantiene la llave de P9-W5.
  - La fuente normalizada mantiene la llave centrada y usa esquinas transparentes redondeadas.
  - La version sube a `0.1.3` para diferenciar instaladores y refrescar assets instalados.
  - El producto sigue siendo `Focus Track` y el binario sigue siendo `focus-track.exe`.
  Verification:
  - `cargo check --manifest-path src-tauri\Cargo.toml`
  - `npm test`
  - `npm run build`
  - `npm run tauri build`
  Evidence:
  - P9-W6 genera iconos desde `resources/app-icon-source.png` con corner radius `210`.

## 5. Exit Criteria

- P9-W1 queda cerrado con CSP estricta implementada.
- Code signing queda definido; la firma real queda pendiente de certificado o proveedor de firma.
- P9-W3 deja validado el entorno local reparado y la app instalada actualizada.
- P9-W4 deja pulida la identidad distribuida y reemplaza el icono default.
- P9-W5 deja aplicado el icono final basado en `resources/img/key.jpg`.
- P9-W6 deja redondeado el icono final de llave.
- No hay runtime remoto, telemetria, updater ni permisos amplios.
- Release Tauri se regenera y abre correctamente.

## 6. Wave Split

- `docs/plans/waves/pomodoro-p9-w1-csp-code-signing-readiness-wave.md`
- `docs/plans/waves/pomodoro-p9-w2-code-signing-definition-wave.md`
- `docs/plans/waves/pomodoro-p9-w3-environment-validation-wave.md`
- `docs/plans/waves/pomodoro-p9-w4-app-identity-polish-wave.md`
- `docs/plans/waves/pomodoro-p9-w5-key-image-icon-wave.md`
- `docs/plans/waves/pomodoro-p9-w6-rounded-key-icon-wave.md`
