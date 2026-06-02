# Phase Plan P5 - Verificacion Y Release

Date: 2026-06-01
Status: P5-W1 Done - P5-W2 Pending
Phase: `P5`
Source master plan: `docs/plans/pomodoro-master-plan.md`

## 1. Goal

Cerrar calidad del MVP con pruebas, smoke checks desktop, build Tauri y auditoria security-first.

## 2. Scope

### Included

- Tests unitarios de dominio.
- Tests de componentes criticos.
- Smoke manual o automatizado Tauri.
- Validacion ventana fija.
- Validacion cierre sin procesos activos.
- Build final `npm run tauri build`.
- Auditoria de seguridad documental y estatica.
- Actualizacion final de docs.

### Excluded

- CI completo si repo no esta publicado.
- Distribucion por tienda.
- Auto-update.
- Firma de codigo avanzada.
- Distribucion fuera del entorno local sin revisar code signing.

## 3. Dependencies And Gates

- Depends on: P4 cerrado.
- Gate to open: MVP funcional con audio y persistencia local.
- Gate to close: build release pasa, PRD verificado y security baseline validado.

## 4. Checklist

- [x] R5.1 Consolidar tests
  Files:
  - `src/**/*.test.ts`
  - `src/**/*.test.tsx`
  - `package.json`
  Acceptance:
  - Sesion, timer, audio y session log cubiertos.
  - Duraciones no exactas cubiertas, incluyendo `00:05:50.87`.
  Verification:
  - `npm test` pasa: 11 archivos de test, 45 tests.

- [ ] R5.2 Smoke checks Tauri
  Files:
  - `docs/plans/pomodoro-p5-verification-release-plan.md`
  Acceptance:
  - Abre `Starting` y selector.
  - Completa por duracion real del audio.
  - Minimizar no pausa.
  - Ventana no redimensionable.
  - Cerrar no deja proceso activo.
  Verification:
  - `npm run tauri dev`
  Status:
  - Pendiente para `P5-W2`. P5-W1 documento los gaps de smoke manual y cubrio play/stop, skip break, cancelar y close mediante tests automatizados de dominio/control model.

- [ ] R5.3 Build release
  Files:
  - `src-tauri/tauri.conf.json`
  - `src-tauri/Cargo.toml`
  - `package.json`
  Acceptance:
  - `npm run tauri build` completa.
  - Artefacto se localiza y abre.
  Verification:
  - `npm run tauri build`

- [ ] R5.4 Auditoria security-first
  Files:
  - `src/`
  - `src-tauri/`
  - `package.json`
  - `docs/security-baseline.md`
  Acceptance:
  - No hay CDNs, YouTube, iframes, scripts remotos, telemetria ni backend.
  - No hay updater automatico.
  - Capabilities/permissions/scopes minimos y documentados.
  - No hay filesystem amplio.
  - Cada dependencia adicional justificada.
  Verification:
  - `rg -n "https://|http://|youtube|iframe|cdn|script src|telemetry|updater" src src-tauri package.json`
  - `rg -n "capabilities|permissions|scope|fs:" src-tauri`
  P5-W1 Evidence:
  - Tests estaticos agregados en `src/domain/security/securityBaseline.test.ts`.
  - Greps reportan solo registry sources de `Cargo.lock`, schema/devUrl localhost de Tauri y `core:default`; `scopeguard` es falso positivo de crate.

- [ ] R5.5 Sincronizar docs finales
  Files:
  - `docs/`
  Acceptance:
  - Estado real del MVP reflejado.
  - Riesgos restantes documentados.
  Verification:
  - `rg "Status:|Exit Criteria|Verification" docs`

## 5. Exit Criteria

- Tests pasan.
- Smoke checks pasan.
- Build release pasa.
- Security baseline pasa sin excepciones MVP.
- Docs reflejan estado real.

## 6. Wave Split

- `docs/plans/waves/pomodoro-p5-w1-tests-wave.md`
- `docs/plans/waves/pomodoro-p5-w2-build-release-wave.md`
