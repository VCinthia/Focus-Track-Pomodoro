# Phase Plan P9 - Distribution Hardening

Date: 2026-06-09
Status: P9-W1 Verified - Code Signing Pending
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
- Ampliar tests estaticos para evitar regresar a CSP nula.
- Regenerar build release Tauri.

### Excluded

- Compra, provisionamiento o instalacion de certificado.
- Firma real de exe/MSI/NSIS.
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

- [ ] R9.3 Preparar code signing real.
  Files:
  - `src-tauri/tauri.conf.json`
  - documentacion de distribucion futura
  Acceptance:
  - Existe certificado Windows valido o una decision formal de firma.
  - Private key, password y secrets quedan fuera de Git.
  - Pipeline local/CI puede firmar exe/MSI/NSIS de forma repetible.
  Verification:
  - Verificacion manual de firma del artefacto generado.
  Evidence:
  - Pendiente por requerir certificado y decision de distribucion.

## 5. Exit Criteria

- P9-W1 queda cerrado con CSP estricta implementada.
- Code signing queda documentado como pendiente real de distribucion formal.
- No hay runtime remoto, telemetria, updater ni permisos amplios.
- Release Tauri se regenera y abre correctamente.

## 6. Wave Split

- `docs/plans/waves/pomodoro-p9-w1-csp-code-signing-readiness-wave.md`
