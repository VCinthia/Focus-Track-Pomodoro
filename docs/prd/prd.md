# PRD - Widget Pomodoro

Date: 2026-06-10
Status: MVP Finalized - Distribution Identity Polished

Source artifacts:

- `docs/DOCUMENTACION_APP.md`
- `Widget Pomodoro.pdf`
- `Widget Pomodoro.fig`
- Expected audio inventory in `resources/pomodoro-session-audios/`

Security source:

- `docs/security-baseline.md`

## Implementation Status

Local MVP core and P6 final closeout are implemented on 2026-06-02:

- Functional scope implemented for `Starting`, selector, focus, break, pause/resume, cancel/finalize, close and local session counting.
- Effective durations derive from local audio metadata with tested fallback behavior.
- Active focus/break audio starts with an approximately 2 second fade-in and ends with an approximately 2 second fade-out.
- P8-W7 replaces the native app frame with an app-owned `✨ Focus Track` titlebar; its `-` button covers minimize.
- The visible active-session action is `Finalize session` and finalizes only the current session.
- The app-owned `x` close finalizes any active session as appropriate, fades out audio, and exits the process without residual app process.
- `npm test` passes with 14 test files and 59 tests.
- `npm run tauri build` passes and generates release executable, MSI and NSIS artifacts.
- Runtime security baseline verified: no remote content, telemetry, backend, automatic updater or broad filesystem access.
- P9-W1 replaces `security.csp = null` with a strict packaged CSP and a separate Tauri dev CSP for Vite localhost/HMR.
- P9-W2 defines Windows code signing with Authenticode/SignTool, external certificate material and verification for exe, MSI and NSIS.
- P9-W4 updates the distributed identity to `Focus Track`, `focus-track.exe`, version `0.1.1` and a project-owned icon.
- P9-W5 updates the distributed icon to the user-provided key illustration, version `0.1.2`, while keeping the `Focus Track` identity and `focus-track.exe` binary name.
- P9-W6 rounds the key icon corners, version `0.1.3`, while keeping the same key artwork and app identity.
- Post-MVP UI redesign has local Figma PDFs and handoff notes documented in `docs/post-mvp-ui-redesign-inputs.md`.
- Post-MVP Figma PDFs are now available in `resources/figma/` and mapped in `docs/figma-redesign-flow.md`.
- Post-MVP implementation is complete in P8. P8-W1 implements the initial sequential focus rail state and control semantics, P8-W2 implements the local React/CSS Figma frame UI, P8-W3 verifies accessible motion, desktop smoke and release build, P8-W4 corrects PDF fidelity, P8-W5 polishes post-rest selector flow and graphic-piece assets, P8-W6 syncs focus transition timing to the verified 7 second interlude, and P8-W7 replaces the native frame with an app-owned Figma-aligned titlebar.
- External formal distribution still requires acquiring the certificate/signing provider and running a signed release build.

## Post-MVP Figma Flow

The Figma redesign introduces a guided sequence, polished in P8-W5 to return control to the complete selector after rest:

- Selecting `15` moves through `15 -> rest -> selector`.
- Selecting `30` moves through `30 -> rest -> selector`.
- Selecting `45` moves through `45 -> completed -> selector`.
- `Finalize session` exits through the goodbye frame.
- `Finalize session` completes and counts the current session.
- `Stop` completes the current session and returns to the time selector.
- Back arrow discards the active session and returns to the selector without counting elapsed time.
- Next skips the current rest and returns to the complete selector.
- Rest keeps the `Relax: 5 minutes` copy while its timer runs from `00:00` to `05:51`.
- Focus transition screens wait for the verified 7 second local interlude before starting the selected focus audio.

The detailed frame map and confirmed product decisions live in `docs/figma-redesign-flow.md`.

## Vision

Focus Track es la identidad distribuida de Widget Pomodoro: una aplicacion de escritorio compacta para sostener sesiones de foco breves con una experiencia visual tranquila y musica local. La app debe sentirse como un acompanante pequeno: se abre, permite elegir una duracion nominal, reproduce una pista lofi, muestra progreso y guia el retorno a descanso o nueva seleccion.

## Problem Statement

Las herramientas de productividad suelen exigir configuracion, cuentas o metricas antes de empezar. Este MVP resuelve un caso mas simple: iniciar foco rapido, mantener una senal visual clara del tiempo y acompanarlo con audio local sin depender de servicios externos.

## Product Goals

- Iniciar una sesion con una decision principal: `15`, `30` o `45` minutos nominales.
- Mantener interfaz compacta, visual y calma.
- Reproducir audio local real para foco y descanso.
- Usar duracion real del audio local como duracion efectiva.
- Guiar el flujo posterior: P8-W5 conserva descanso nominal para 15/30, vuelve al selector completo despues de descanso y usa completed temporal para 45.
- Registrar sesiones localmente para derivar contador diario.
- Mantener el MVP local-first con Tauri, assets locales, sin contenido remoto y con security baseline.

## Non-Goals

- Cuentas, login o sincronizacion cloud.
- Backend remoto.
- Metricas avanzadas.
- Calendarios, tareas o integraciones.
- Playlists complejas.
- Base de datos local en MVP.
- CDNs, YouTube, iframes, scripts remotos o assets externos en runtime.
- Updater automatico.
- Secretos, tokens, credenciales, telemetria o envio de datos fuera de la maquina.

## Users And Stakeholders

- Usuaria principal: persona que quiere iniciar ciclos de foco rapido desde escritorio.
- Stakeholder de producto/diseno: CinthiaRV.
- Implementadores: agentes o desarrolladores ejecutando el plan Tauri + React + TypeScript bajo `docs/security-baseline.md`.

## Scope Included

- Pantalla `Starting`.
- Selector nominal `15`, `30`, `45`.
- Transiciones breves.
- Temporizador con transcurrido, restante y barra de progreso.
- Play/pause reversible.
- Descanso nominal despues de 15/30 y selector completo despues de completar o saltear descanso.
- `Next` saltea descanso y vuelve al selector completo.
- Finalizar/cancelar sesion activa.
- Minimizar sin pausar.
- Cerrar/concluir app.
- Registro local y contador diario derivado.
- Assets visuales y audios locales.
- Footer `Cinthia Romina Vota - 2026`.
- Ventana final fija `300 x 400 px`, no redimensionable.

## Scope Excluded

- Historial visual avanzado.
- Estadisticas agregadas.
- Seleccion avanzada de audio.
- Persistencia remota.
- Multiusuario.
- Distribucion con updater.

## MVP First Functional Slice

El primer slice valido abre una ventana Tauri con capabilities, permissions y scopes minimos, muestra `Starting`, avanza a `Inicio`, permite elegir `15`, ejecuta una sesion pausible con audio local, registra sesion completada, entra en descanso nominal, permite saltearlo o completarlo y vuelve a `Inicio`.

## Functional Requirements

### MVP Baseline

1. Al abrir la app, se muestra `Starting` y luego `Inicio`.
2. `Inicio` ofrece `15`, `30`, `45`.
3. Elegir `15` inicia preparacion y foco nominal de 15.
4. Elegir `30` inicia foco nominal de 30.
5. Elegir `45` inicia foco nominal de 45.
6. Durante foco, la app muestra elapsed, remaining, progreso, pista actual y sesiones completadas hoy.
7. Play/pause pausa y reanuda temporizador y audio.
8. Finalizar/cancelar vuelve a `Inicio` y registra interrupcion si no se completo.
9. Completar foco nominal 15 o 30 incrementa contador y navega a descanso.
10. Completar foco nominal 45 incrementa contador y vuelve al selector.
11. Descanso usa pista local de descanso y permite saltear.
12. Completar o saltear descanso vuelve a `Inicio`.
13. Minimizar no pausa estado ni audio.
14. Cerrar con sesion activa registra interrupcion sin modal pesado.
15. Audio se reproduce desde archivos locales offline.
16. Registro local conserva inicio, fin, duracion nominal, duracion planificada real, duracion real, tipo, resultado y pista.
17. La UI no carga contenido remoto en runtime.
18. Las sesiones y descansos finalizan por duracion real del audio local asociado.
19. `5 minutes rest session.mp3` es el descanso confirmado y dura `00:05:50.87`.
20. `interlude session.mp3` queda reservado para interludio/transicion y esta verificado en 7 segundos.

### P8 Figma Redesign

1. Frame 1 muestra start/loading y avanza a frame 2.
2. Frame 2 permite seleccionar `15`, `30` o `45`.
3. Seleccionar `15` ejecuta `15 -> rest -> selector`.
4. Seleccionar `30` ejecuta `30 -> rest -> selector`.
5. Seleccionar `45` ejecuta `45 -> completed -> selector`.
6. Frame 4 y frame 7 reutilizan el mismo PDF de descanso pero conservan contexto distinto.
7. `Finalize session` completa, cuenta y navega a frame 11 goodbye.
8. `Stop` completa la sesion actual y vuelve al selector frame 2.
9. Back arrow descarta la sesion activa, vuelve al selector y no cuenta elapsed descartado.
10. Next saltea el descanso actual y vuelve al selector completo.
11. El descanso conserva copy `Relax: 5 minutes` y timer efectivo de `00:00` a `05:51`.
12. Las transiciones visuales son armoniosas, cortas y respetan `prefers-reduced-motion`.
13. Las transiciones hacia foco esperan los 7 segundos verificados de `interlude session.mp3` antes de iniciar el audio activo.

## Non-Functional Requirements

- Performance: widget fluido en `300 x 400`.
- Reliability: timer derivado de timestamps y duracion real del audio.
- Offline: MVP completo funciona sin red despues de instalar.
- Privacy: datos de sesion permanecen locales.
- Security: toda implementacion Tauri usa capabilities minimas, permissions explicitas y scopes restringidos.
- Security: packaged builds use a non-null local-only CSP; dev CSP is limited to localhost/HMR.
- Maintainability: separar dominio de sesion/timer/audio/persistencia de UI.
- Accessibility baseline: controles con etiquetas accesibles y foco razonable.

## Success Criteria

- Flujo MVP `open -> select -> focus -> complete -> break/select -> repeat/exit` funciona.
- Flujo P8 `open -> select -> focus/rest/select` y `45 -> completed -> select` funciona.
- Contador diario se deriva de registros, no de contador aislado.
- Audio visible coincide con pista reproducida.
- Duracion efectiva viene del audio local.
- Ventana final es fija y no redimensionable.
- No hay dependencia de cuentas, cloud o servicios externos.
- No hay runtime remoto, telemetria, updater automatico ni backend.
