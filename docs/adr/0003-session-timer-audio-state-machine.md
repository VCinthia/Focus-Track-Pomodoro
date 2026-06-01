# ADR 0003: State Machine De Sesion, Timer Y Audio

Date: 2026-06-01
Status: Proposed Restored
Builds on: ADR 0001, ADR 0002

## Context

El producto tiene estados y reglas distintas:

- `15` y `30` completados llevan a descanso nominal.
- `45` completado vuelve al selector.
- play/stop es pausa reversible.
- cancelar/finalizar no es cerrar la app.
- cerrar con sesion activa registra interrupcion.
- descanso puede saltearse.

El temporizador no debe depender de valores exactos hardcodeados desde las etiquetas `15`, `30`, `45` o `5`. Debe derivar `elapsed`, `remaining` y `progress` del tiempo real contra la duracion real del audio local asociado.

Descanso confirmado en planificacion:

- `5 minutes rest session.mp3`
- Duracion esperada: `00:05:50.87`

## Decision

La implementacion modelara el flujo como state machine o reducer explicito en TypeScript.

React coordinara:

- estado de pantalla;
- sesion activa;
- etiqueta nominal seleccionada;
- archivo de audio local seleccionado;
- duracion planificada real desde audio local;
- timestamps de inicio, pausa y reanudacion;
- progreso derivado;
- reproduccion de audio;
- persistencia al completar, saltear, cancelar o cerrar.

Estados conceptuales:

- `starting`
- `select`
- `transition`
- `focus`
- `break`
- `completed`
- `exit`

Eventos conceptuales:

- `APP_STARTED`
- `START_FOCUS(nominalDuration, audioFile)`
- `TRANSITION_DONE`
- `PLAY`
- `PAUSE`
- `TICK`
- `FOCUS_COMPLETED`
- `BREAK_COMPLETED`
- `SKIP_BREAK`
- `CANCEL_SESSION`
- `MINIMIZE_WINDOW`
- `CLOSE_APP`

Audio:

- Foco reproduce archivo local correspondiente a etiqueta nominal.
- Descanso reproduce `5 minutes rest session.mp3`.
- `interlude session.mp3` queda para interludio/transicion.
- `Now Playing` debe coincidir con audio real.
- Pausar detiene timer y audio; reanudar continua ambos.

## Alternatives Considered

1. Estados dispersos en componentes React - rechazado por riesgo de contradicciones.
2. Timer por decrementos acumulados - rechazado por throttling, minimizado y renders retrasados.
3. Audio independiente del flujo - rechazado porque UI y audio deben mantenerse alineados.

## Consequences

### Positive

- Reglas centralizadas y testeables.
- Timer tolera pausas y minimizado.
- Persistencia correcta de resultados.
- UI renderiza desde estado derivado.

### Negative

- Requiere contratos de eventos antes de UI completa.
- Transiciones visuales deben integrarse sin duplicar reglas.
- Cierre debe canalizarse por evento controlado.

## Verification Impact

Pruebas futuras:

- formato `MM:SS` y `-MM:SS`;
- progreso `elapsed / sessionDuration`;
- duraciones no exactas respecto de etiqueta visible;
- pausa reversible;
- 15/30 completan foco y abren descanso;
- 45 completa foco y vuelve a selector;
- descanso completado o salteado vuelve a selector;
- cancelar registra interrupcion;
- cerrar con foco activo registra interrupcion.
