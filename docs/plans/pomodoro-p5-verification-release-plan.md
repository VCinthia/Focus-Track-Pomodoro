# Phase Plan P5 - Verificacion Y Release

Date: 2026-06-01
Status: Done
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

- [x] R5.2 Smoke checks Tauri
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
  - Completo en `P5-W2`.
  Evidence:
  - `npm run tauri dev` lanza `target/debug/widget-pomodoro.exe` desde Build Tools y queda sin procesos residuales luego del cierre controlado.
  - Smoke release lanza `src-tauri/target/release/widget-pomodoro.exe`, muestra `Widget Pomodoro`, responde y queda sin procesos residuales luego del cierre controlado.
  - Ventana fija `300 x 400`, no redimensionable y no maximizizable confirmada por `src-tauri/tauri.conf.json`.

- [x] R5.3 Build release
  Files:
  - `src-tauri/tauri.conf.json`
  - `src-tauri/Cargo.toml`
  - `package.json`
  Acceptance:
  - `npm run tauri build` completa.
  - Artefacto se localiza y abre.
  Verification:
  - `npm run tauri build`
  Evidence:
  - `npm run tauri build` pasa desde Build Tools con Rust en `PATH` y ScopeCppSDK en `INCLUDE`.
  - Artefactos generados:
    - `src-tauri/target/release/widget-pomodoro.exe`
    - `src-tauri/target/release/bundle/msi/Widget Pomodoro_0.1.0_x64_en-US.msi`
    - `src-tauri/target/release/bundle/nsis/Widget Pomodoro_0.1.0_x64-setup.exe`
  - El primer intento fallo por variable `INCLUDE` mal expandida en el comando de shell, no por codigo de la app; el retry con `cmd.exe /v:on` paso.

- [x] R5.4 Auditoria security-first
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
  P5-W2 Evidence:
  - Remote-content grep sin `Cargo.lock` solo reporta schema Tauri y `devUrl` localhost.
  - Grep completo reporta registry sources en `Cargo.lock`; no hay runtime UI remoto.
  - Capability/filesystem grep reporta solo `permissions: ["core:default"]`; no hay `fs:` ni scopes amplios.
  - Updater automatico no esta configurado.
  - El build descarga tooling MSI/NSIS verificado por hash durante build; esto no se incorpora como contenido remoto runtime.

- [x] R5.5 Sincronizar docs finales
  Files:
  - `docs/`
  Acceptance:
  - Estado real del MVP reflejado.
  - Riesgos restantes documentados.
  Verification:
  - `rg "Status:|Exit Criteria|Verification" docs`
  Evidence:
  - Wave P5-W2, phase P5, master plan, engineering readiness y security baseline sincronizados con resultados finales.
  - Code signing y CSP quedan documentados como hardening previo a distribucion externa, no como blocker para MVP local.

## 5. Exit Criteria

- Tests pasan.
- Smoke checks pasan.
- Build release pasa.
- Security baseline pasa sin excepciones MVP.
- Docs reflejan estado real.

All exit criteria met for the local MVP release on 2026-06-02.

## 6. Wave Split

- `docs/plans/waves/pomodoro-p5-w1-tests-wave.md`
- `docs/plans/waves/pomodoro-p5-w2-build-release-wave.md`
