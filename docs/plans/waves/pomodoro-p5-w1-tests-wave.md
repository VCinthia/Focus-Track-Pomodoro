# Wave P5-W1 - Tests

Date: 2026-06-01
Status: Done
Wave ID: `P5-W1`
Source Phase: `P5`
Source Phase Plan: `docs/plans/pomodoro-p5-verification-release-plan.md`
Suggested Branch: `pomodoro/p5-w1-tests`
Suggested PR Title: `[P5-W1] Consolidate MVP tests`

## Related Issues

- Epic: `N/A`
- Phase: `N/A`
- Execution: `N/A`

## Goal

Consolidar pruebas automatizadas del MVP y checks security-first.

## File Scope

- `src/**/*.test.ts`
- `src/**/*.test.tsx`
- `src/domain/`
- `src/features/`
- `package.json`

## Checklist

- [x] W1.1 Tests de state machine y timer con duraciones reales no exactas.
- [x] W1.2 Tests de audio y session log.
- [x] W1.3 Tests de controles criticos UI.
- [x] W1.4 Documentar gaps de smoke manual.
- [x] W1.5 Checks estaticos contra runtime remoto, updater y filesystem amplio.

## Acceptance Criteria

- `npm test` pasa.
- Reglas 15/30/45/break cubiertas.
- Timer cubre descanso `00:05:50.87`.
- Play/pause, skip break, cancelar y close cubiertos o con smoke documentado.
- Checks detectan CDNs, YouTube, iframes, scripts remotos, updater y filesystem amplio.

## Verification

```powershell
npm test
npm run build
rg -n "https://|http://|youtube|iframe|cdn|script src|telemetry|updater" src src-tauri package.json
rg -n "capabilities|permissions|scope|fs:" src-tauri
```

## Results

- `npm test` pasa: 11 archivos de test, 45 tests.
- `npm run build` pasa.
- Tests agregados cubren modelos de controles criticos de UI: opciones `15`, `30`, `45`, visibilidad de End, Pause/Resume, Complete, Cancel y Skip solo en descanso.
- Tests de planes/assets cubren mapeos locales de foco, descanso `5` con duracion real `350_870 ms` (`00:05:50.87`) e interludio local.
- Tests security-first estaticos agregados en `src/domain/security/securityBaseline.test.ts` cubren ausencia de contenido remoto runtime, servicios no permitidos y filesystem amplio en capabilities.
- `rg -n "https://|http://|youtube|iframe|cdn|script src|telemetry|updater" src src-tauri package.json` solo reporta `Cargo.lock` registry sources, `tauri.conf.json` schema y `devUrl` localhost.
- `rg -n "capabilities|permissions|scope|fs:" src-tauri` solo reporta `scopeguard` en `Cargo.lock` y `permissions: ["core:default"]` en `default.json`.

## Smoke Gaps

- Play/pause, skip break, cancel y close quedan cubiertos por tests de reducer, audio controller, session log y modelo de controles.
- Smokes Tauri finales de ventana no redimensionable, minimizar sin pausa, cierre sin proceso activo y build release quedan para `P5-W2`.

## Parent Plan Sync

- [x] Actualizar `R5.1` y documentar `R5.2` pendiente de smoke final.
- [x] Mantener phase plan alineado.
- [x] Registrar final status.
