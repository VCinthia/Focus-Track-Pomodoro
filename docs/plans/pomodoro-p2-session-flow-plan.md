# Phase Plan P2 - Flujo De Sesion Y Temporizador

Date: 2026-06-01
Status: P2-W1 Done - P2-W2 Pending
Phase: `P2`
Source master plan: `docs/plans/pomodoro-master-plan.md`

## 1. Goal

Implementar modelo de sesion, estados, transiciones, temporizador, pausa, cancelacion, completado y descanso. Esta fase no debe pedir nuevos permisos Tauri.

## 2. Scope

### Included

- State machine o reducer en TypeScript.
- Reglas de foco nominal `15`, `30`, `45`.
- Break nominal para `15` y `30`.
- Duracion efectiva desde audio local asociado.
- Retorno al selector para `45`.
- Formato de tiempo y progreso.
- Tests unitarios de dominio.

### Excluded

- Estetica final.
- Persistencia real.
- Audio real.
- Controles Tauri de ventana.
- Capabilities/permissions/scopes nuevos.

## 3. Dependencies And Gates

- Depends on: P1 cerrado.
- Gate to open: scaffold compila y baseline inicial sin permisos ajenos.
- Gate to close: reglas de sesion y timer probadas.

## 4. Checklist

- [x] R2.1 Definir contratos
  Files:
  - `src/domain/session/`
  Acceptance:
  - Estados y eventos cubren `starting`, `select`, `transition`, `focus`, `break`, `completed`, `exit`.
  - Se separa etiqueta nominal, audio local y duracion planificada real.
  Verification:
  - `npm test -- session`

- [x] R2.2 Implementar reducer/state machine
  Files:
  - `src/domain/session/sessionReducer.ts`
  - `src/domain/session/sessionReducer.test.ts`
  Acceptance:
  - `15` y `30` completados por audio pasan a break.
  - `45` completado vuelve a selector.
  - Cancelar registra interrupcion y vuelve a selector.
  Verification:
  - `npm test -- sessionReducer`

- [ ] R2.3 Implementar timer derivado
  Files:
  - `src/domain/timer/`
  Acceptance:
  - `elapsed`, `remaining` y `progress` derivan de timestamps.
  - `remaining` y `progress` usan `sessionDuration`.
  - Pausa/reanudacion no pierden progreso.
  - Tests cubren duracion no exacta, incluyendo `00:05:50.87`.
  Verification:
  - `npm test -- timer`

- [ ] R2.4 Integrar flujo minimo React
  Files:
  - `src/App.tsx`
  - `src/features/session/`
  Acceptance:
  - UI recorre estados basicos sin audio ni persistencia real.
  Verification:
  - `npm run build`

## 5. Exit Criteria

- State machine testeada.
- Timer derivado testeado.
- Flujos nominales 15/30/45 y break cubiertos.
- App renderiza flujo funcional minimo.

## 6. Wave Split

- `docs/plans/waves/pomodoro-p2-w1-session-state-machine-wave.md`
- `docs/plans/waves/pomodoro-p2-w2-timer-break-flow-wave.md`
