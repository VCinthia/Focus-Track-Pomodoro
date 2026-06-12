# Focus Track / Widget Pomodoro - Documentacion De App

## Estado De Implementacion

MVP funcional cerrado al 2026-06-02; redisenio Figma post-MVP cerrado, corregido contra PDFs, pulido en flujo y sincronizado con el interlude al 2026-06-08. P9-W1 agrega hardening inicial de distribucion al 2026-06-09, P9-W4 cierra identidad de app al 2026-06-10 y P9-W6 refina el icono al 2026-06-12:

- App Tauri + React + TypeScript + npm implementada.
- Ventana fija `300 x 400`, no redimensionable, no maximizizable y con barra propia de app.
- Selector de foco `15`, `30`, `45`, temporizador, pausa/reanudacion, cancelacion, finalizacion, cierre y descanso implementados.
- Duracion efectiva derivada de metadata de audio local con fallback verificado.
- Fade de volumen de aproximadamente 2 segundos al iniciar y finalizar sesiones de foco/descanso.
- P8-W7 reemplaza el marco nativo por una barra propia `✨ Focus Track`.
- La accion visible `Finalize session` finaliza solo la sesion actual.
- El boton propio `-` minimiza sin pausar sesion ni audio.
- El boton propio `x` finaliza el cierre seguro: registra la sesion activa si aplica, baja el audio y cierra el proceso.
- Audios locales versionados en `resources/pomodoro-session-audios/`.
- Registro local app-owned via `localStorage` del WebView y contador diario `Focus today`.
- Tests automatizados actuales pasan: 14 archivos, 59 tests.
- Build release Tauri pasa desde PowerShell normal y genera ejecutable, MSI y NSIS.
- Sin contenido remoto runtime, telemetria, backend, updater automatico ni filesystem amplio.
- El redisenio visual post-MVP ya tiene PDFs Figma locales documentados y decisiones de flujo confirmadas.
- Los PDFs de Figma del redisenio post-MVP estan en `resources/figma/` y se documentan en `docs/figma-redesign-flow.md`.
- P8-W1 implementa el modelo secuencial y la semantica de controles.
- P8-W2 implementa la UI runtime como frames React/CSS locales basados en el mapa Figma.
- P8-W3 implementa motion accesible, smoke desktop y release final del redisenio.
- P8-W4 corrige fidelidad visual: usa assets locales derivados de PDFs Figma, quita la `x` interna y reemplaza botones de texto por iconos circulares.
- P8-W5 pule fidelidad y flujo: start visible aproximadamente 2 segundos, descanso vuelve al selector completo, completed vuelve al selector despues de aproximadamente 3 segundos, iconos circulares salen de piezas graficas y goodbye usa `GoodBye 🎐`.
- P8-W6 sincroniza `interlude session.mp3` a un clip local verificado de 7 segundos y hace que las transiciones de foco esperen esa duracion antes de iniciar el audio activo.
- P9-W1 reemplaza `security.csp = null` por una CSP de produccion local-only y agrega `devCsp` para Tauri dev con Vite localhost/HMR.
- P9-W2 define code signing real para distribucion formal: Authenticode/SignTool, certificado externo, override Tauri local/CI no versionado y verificacion de exe, MSI y NSIS.
- P9-W3 confirma que Visual Studio/Windows SDK ya compila Tauri desde PowerShell normal y que la app instalada fue actualizada con el NSIS generado.
- P9-W4 cambia la identidad distribuida a `Focus Track`, genera `focus-track.exe`, sube la version a `0.1.1` y reemplaza el icono default de Tauri por un icono propio.
- P9-W5 sube la version a `0.1.2` y reemplaza el icono abstracto por la ilustracion de llave provista en `resources/img/key.jpg`, normalizada en `resources/app-icon-source.png` y regenerada como iconos Tauri.
- P9-W6 sube la version a `0.1.3` y mantiene la misma llave con bordes redondeados y esquinas transparentes para que el icono no se vea como un bloque cuadrado.
- Distribucion externa formal queda pendiente de adquirir certificado/proveedor y ejecutar una build firmada.

## 1. Proposito

Focus Track es la identidad distribuida de Widget Pomodoro: una aplicacion de escritorio orientada a sesiones de foco breves, con una experiencia visual calmada y acompanada por una pista musical. La intencion es que la usuaria elija rapidamente una duracion, entre en modo foco con pocas distracciones y, al finalizar, el flujo la guie hacia descanso o hacia una nueva eleccion de sesion segun el tipo de foco elegido.

El diseno base proviene del Figma/PDF original del proyecto. La app esta pensada como widget compacto, no como una suite de productividad completa.

Este documento describe producto, alcance, comportamiento y experiencia. No define arquitectura interna, estructura de carpetas, formato de almacenamiento, capabilities, permissions, scopes ni decisiones internas de Tauri.

## 2. Alcance Funcional Del MVP

La primera version debe cubrir:

- Pantalla inicial de carga.
- Selector de duracion de foco nominal: 15, 30 o 45 minutos.
- Temporizador visual con barra de progreso.
- Control de reproduccion basico MVP: play/pause reversible.
- Texto contextual de sesion actual y musica activa.
- Descanso nominal de 5 minutos posterior a sesiones de 15 y 30, con opcion de saltearlo.
- Conteo visible de sesiones completadas en el dia.
- Minimizar el widget desde el boton propio `-` de la barra `✨ Focus Track`.
- Finalizar/cancelar la sesion actual sin cerrar toda la app.
- Cierre/salida del widget cuando la usuaria decide concluir el trabajo.
- Retorno al selector cuando corresponda.
- Registro local de sesiones para derivar el contador diario.

## Redisenio Figma Post-MVP

El nuevo diseno propuso inicialmente un rail secuencial. P8-W5 lo ajusta para devolver control libre al selector despues de cada descanso:

- Si se selecciona `15`, el flujo avanza por `15`, descanso y vuelve al selector completo.
- Si se selecciona `30`, el flujo avanza por `30`, descanso y vuelve al selector completo.
- Si se selecciona `45`, el flujo avanza por `45`, muestra completado aproximadamente 3 segundos y vuelve al selector completo.
- `Finalize session` completa la sesion actual y sale por el frame 11.
- `Stop` completa la sesion actual y vuelve al selector frame 2.
- La flecha atras descarta la sesion en curso y vuelve al selector sin contar minutos.
- `Next` saltea el descanso actual y vuelve al selector completo.

Fuente de frames: `docs/figma-redesign-flow.md`.

Estado actual P8:

- La app renderiza selector, foco 15/30/45, descanso reutilizable, transiciones, completado y goodbye como frames CSS nativos en `300 x 400`.
- Los PDFs locales permanecen como referencia canonica de diseno; no se cargan como UI runtime.
- Las transiciones entre frames usan motion CSS local de `260ms` y se desactivan bajo `prefers-reduced-motion: reduce`.
- El smoke final P8-W3 valido el rail `15 -> 30 -> 45`, Tauri dev, build release y cierre sin procesos residuales.
- El fix P8-W4 valida selector y foco 15 contra los PDFs reales en viewport `300 x 400`, sin controles internos ajenos al diseno, y regenera el release Tauri.
- P8-W5 reemplaza el rail post-descanso por selector libre, mantiene transiciones iniciales con interlude y usa `resources/figma/piezas graficas.docx` como fuente practica para iconos y recortes derivados.
- P8-W6 reemplaza el interlude por el segmento local `0:00` a `0:07` y evita que las transiciones de foco lo corten antes de completar los 7 segundos.

Fuera del alcance inicial:

- Cuentas de usuario.
- Cloud sync.
- Backend remoto.
- Calendarios, tareas o integraciones externas.
- Metricas avanzadas de concentracion o productividad.
- Playlists complejas.
- Base de datos local, salvo decision futura justificada.
- Updater automatico.
- Telemetria, autenticacion, secretos, tokens o envio de datos fuera de la maquina.

## 3. Nota Local Y Seguridad Del MVP

El MVP es una aplicacion local de escritorio con Tauri como tecnologia objetivo. La experiencia de usuario no carga contenido remoto en runtime: no usa YouTube, CDNs, iframes, scripts remotos ni assets externos para funcionar.

Los audios del MVP son archivos locales. Las opciones de 15, 30, 45 y descanso de 5 minutos son etiquetas nominales de producto: la duracion efectiva de cada sesion debe seguir la duracion real del archivo de audio local asociado, porque los audios pueden no durar exactamente el valor visible.

`interlude session.mp3` es un asset local de transicion verificado en 7 segundos. Se usa solo desde `resources/pomodoro-session-audios/`; no se carga YouTube ni ningun origen remoto en runtime.

Las imagenes y assets visuales deben venir del repositorio, del diseno original o de una fuente oficial/documentada antes de incorporarse al proyecto.

Las restricciones tecnicas de Tauri, incluyendo capabilities, permissions y scopes, se documentan fuera de este documento en `docs/security-baseline.md`.

Desde P9-W1, la build empaquetada Tauri usa CSP estricta para limitar scripts, estilos, imagenes, audio e IPC a origen local y protocolos internos de Tauri. La CSP de desarrollo queda separada para permitir solo `localhost:1420` y WebSocket HMR de Vite.

## 4. Intencion De Experiencia

La app debe sentirse simple, pequena y acompanante. La usuaria no deberia configurar mucho: abre el widget, elige cuanto quiere enfocarse, escucha una pista lofi y mira el progreso si lo necesita.

Principios de experiencia:

- Baja friccion: iniciar una sesion requiere una sola decision principal.
- Interfaz tranquila: ilustraciones suaves, tipografia clara y pocos controles.
- Flujo guiado: al terminar una sesion, la app decide el siguiente paso esperado.
- Widget compacto: todo debe caber en una superficie pequena sin parecer dashboard.
- Estados explicitos: carga, seleccion, transicion, foco, descanso, completado y salida.
- Uso local: la app se comporta como reproductor/temporizador personal, sin depender de cuentas o servicios remotos.

## 5. Pantallas Identificadas

### Starting

Muestra `Starting . . 🎐` y luego avanza automaticamente a `Inicio`.

Comportamiento:

- Se muestra aproximadamente 2 segundos al abrir la app.
- No requiere interaccion.
- Luego navega al selector de foco.

### Inicio

Pantalla de seleccion con el texto `How long would you like to focus?`.

Opciones:

- `15'`
- `30'`
- `45'`

Comportamiento:

- Al elegir `15'`, inicia transicion previa y luego foco nominal de 15 minutos.
- Al elegir `30'`, entra en foco nominal de 30 minutos.
- Al elegir `45'`, entra en foco nominal de 45 minutos.
- En P8-W5, cada opcion inicia su foco correspondiente desde el selector completo.

### Transiciones

Textos detectados:

- `Focus mode begins in 3... 2... 1`

Comportamiento:

- Funcionan como preparacion o cuenta regresiva.
- Las transiciones hacia `15`, `30` y `45` usan el mismo mensaje `Focus mode begins in 3... 2... 1`.
- Las transiciones hacia foco duran aproximadamente 7 segundos para reproducir el interlude completo antes de entrar al foco.
- Luego navegan a la sesion de foco correspondiente.

### Focus 15

Texto esperado:

- `Focus: 15 minutes | Now Playing: Lofi Desk Study Beat`

Comportamiento:

- Temporizador inicia en `00:00`.
- El restante se calcula desde la duracion real del audio local asociado a `15'`.
- En MVP, al completar el audio local de 15 minutos navega a descanso nominal de 5 minutos.
- En P8-W5, despues del descanso vuelve al selector completo con `15`, `30` y `45` disponibles.

### Focus 30

Texto esperado:

- `Focus: 30 minutes | Now Playing: Lofi Desk Study Beat`

Comportamiento:

- Temporizador inicia en `00:00`.
- El restante se calcula desde la duracion real del audio local asociado a `30'`.
- En MVP, al completar el audio local de 30 minutos navega a descanso nominal de 5 minutos.
- En P8-W5, despues del descanso vuelve al selector completo con `15`, `30` y `45` disponibles.

### Focus 45

Texto esperado:

- `Focus: 45 minutes | Now Playing: Lofi Desk Study Beat`

Comportamiento confirmado:

- Temporizador inicia en `00:00`.
- El restante se calcula desde la duracion real del audio local asociado a `45'`.
- En MVP, al completar el audio local de 45 minutos vuelve a `Inicio`.
- En P8-W5, al completar el audio local de 45 minutos navega a frame 10 `Session completed` y luego vuelve automaticamente al selector despues de aproximadamente 3 segundos.

### Descanso

Texto esperado:

- `Relax: 5 minutes | Now Playing: Tea Time Lofi`

Comportamiento:

- Se usa despues de sesiones nominales de 15 o 30 minutos.
- Temporizador inicia en `00:00`.
- El timer visible cuenta desde `00:00` hasta `05:51`, usando la duracion efectiva de `5 minutes rest session.mp3`.
- En MVP, al completar o saltear el descanso vuelve a `Inicio`.
- En P8-W5, completar el descanso o usar `Next` vuelve al selector completo.

### Session Completed

Texto detectado:

- `Session completed - break starts in 3... 2... 1`

Uso P8:

- Frame final despues de completar el foco de 45 minutos.
- No es el destino final de cada foco individual de 15 o 30.
- Desde este estado, la app espera aproximadamente 3 segundos y vuelve al selector.

### Exit

Texto detectado:

- `GoodBye 🎐`

Comportamiento:

- Se alcanza desde `Finalize session`.
- `Finalize session` completa y cuenta la sesion actual antes de navegar a este frame.
- La app se cierra con la `x` propia de la barra `✨ Focus Track`.

## 6. Flujo Principal

Flujo MVP actual antes de P8:

```mermaid
flowchart TD
    Start["Starting"] -->|timeout| Inicio["Inicio: elegir duracion"]
    Inicio -->|elige 15| T1["Transition"]
    T1 --> Focus15["Focus 15 nominal"]
    Inicio -->|elige 30| Focus30["Focus 30 nominal"]
    Inicio -->|elige 45| Focus45["Focus 45 nominal"]
    Focus15 -->|completa audio local| Done15["Sesion completada"]
    Focus30 -->|completa audio local| Done30["Sesion completada"]
    Done15 --> Break5["Relax 5 nominal"]
    Done30 --> Break5
    Break5 -->|completa audio local| Inicio
    Break5 -->|saltear descanso| Inicio
    Focus45 -->|completa audio local| Done45["Sesion completada"]
    Done45 --> Inicio
    Focus15 -->|cancelar| Inicio
    Focus30 -->|cancelar| Inicio
    Focus45 -->|cancelar| Inicio
    Inicio -->|cerrar| Exit["Exit"]
```

El redisenio P8-W5 reemplaza el rail post-descanso por selector libre, segun `docs/figma-redesign-flow.md`.

Flujo P8 Figma:

```mermaid
flowchart TD
    Start["Frame 1: Start"] --> Inicio["Frame 2: Inicio / selector"]
    Inicio -->|elige 15| Focus15["Frame 3: Focus 15"]
    Inicio -->|elige 30| Focus30["Frame 6: Focus 30"]
    Inicio -->|elige 45| Focus45["Frame 9: Focus 45"]
    Focus15 -->|completa| RestA["Frame 4: Rest 5"]
    RestA -->|Next o completa descanso| Inicio
    Focus30 -->|completa| RestB["Frame 7: Rest 5"]
    RestB -->|Next o completa descanso| Inicio
    Focus45 -->|completa| Completed["Frame 10: Session completed"]
    Focus15 -->|Stop| Inicio
    Focus30 -->|Stop| Inicio
    Focus45 -->|Stop| Inicio
    RestA -->|Stop| Inicio
    RestB -->|Stop| Inicio
    Focus15 -->|Back| Inicio
    Focus30 -->|Back| Inicio
    Focus45 -->|Back| Inicio
    RestA -->|Back| Inicio
    RestB -->|Back| Inicio
    Focus15 -->|Finalize session| Goodbye["Frame 11: Goodbye"]
    Focus30 -->|Finalize session| Goodbye
    Focus45 -->|Finalize session| Goodbye
    RestA -->|Finalize session| Goodbye
    RestB -->|Finalize session| Goodbye
    Completed -->|aprox. 3 segundos| Inicio
    Goodbye -->|app-owned x| Closed
```

## 7. Temporizador

Los estados visuales del Figma (`start`, `Medium`, `complete`) no deben implementarse como saltos fijos. La implementacion debe derivar estado, restante y progreso desde timestamps y duracion real del audio:

- `sessionDuration = duracion real del audio local seleccionado`
- `elapsed = now - sessionStart - pausas acumuladas`
- `remaining = sessionDuration - elapsed`
- `progress = elapsed / sessionDuration`

Formato visible:

- Tiempo transcurrido: `MM:SS`.
- Tiempo restante: `-MM:SS`.
- Al completar: duracion real final del audio local en `MM:SS` y restante `--:--`.

## 8. Controles

### Play/Pause MVP

- `play` inicia o reanuda temporizador y audio.
- `pause` pausa temporizador y audio.
- El redisenio P8 introduce `Stop` como accion distinta: completar la sesion actual y volver al selector frame 2.

### Saltear Descanso

- Solo aparece durante descanso.
- Finaliza el descanso y vuelve a `Inicio`.
- No cuenta como foco completado.
- Se registra como descanso salteado.
- En P8, `Next` reemplaza esta intencion cuando el usuario quiere avanzar al siguiente foco sin permanecer en descanso.

### Finalizar Sesion Actual

- En MVP, disponible durante foco y descanso para volver a `Inicio` sin cerrar toda la app.
- En P8, `Finalize session` completa, cuenta y navega al frame 11 goodbye.
- En P8, `Stop` completa la sesion actual y vuelve al selector frame 2.
- En P8, back arrow descarta sin contar ni persistir elapsed descartado.

### Minimizar

- Minimiza desde el boton propio `-` de la barra `✨ Focus Track`.
- No pausa sesion ni audio.
- Al restaurar, mantiene temporizador, progreso, pista y estado.
- La ventana no debe ser redimensionable.

## 9. Fuente De Audio

Ubicacion esperada:

- `resources/pomodoro-session-audios/15 minutes session.mp3`
- `resources/pomodoro-session-audios/30 minutes session.mp3`
- `resources/pomodoro-session-audios/45 minutes session.mp3`
- `resources/pomodoro-session-audios/5 minutes rest session.mp3`
- `resources/pomodoro-session-audios/interlude session.mp3`

Uso esperado:

- `15 minutes session.mp3`, `30 minutes session.mp3` y `45 minutes session.mp3` son foco.
- `5 minutes rest session.mp3` es descanso; duracion real esperada `00:05:50.87`.
- `interlude session.mp3` es interludio/transicion.
- Las sesiones finalizan por duracion real del audio local asociado.
- El texto `Now Playing` debe corresponder al archivo realmente reproducido.

## 10. Registro Local

La app guarda un registro local de sesiones para derivar el contador diario visible.

Datos conceptuales por sesion:

- Inicio y fin.
- Duracion nominal seleccionada.
- Duracion planificada real derivada del audio local.
- Duracion real.
- Tipo: `focus` o `break`.
- Resultado: `completed`, `paused`, `skipped` o `interrupted`.
- Pista usada.

Reglas:

- Una sesion de foco cuenta como completada solo si llega a la duracion real del audio objetivo.
- En P8, `Finalize session` es una excepcion confirmada: completa y cuenta la sesion actual aunque se use antes de terminar la duracion nominal.
- Una sesion pausada no se duplica.
- Cancelar registra `interrupted`.
- Descanso salteado registra `skipped`.
- Cerrar con sesion activa registra `interrupted`.

## 11. Requisitos Visuales

- Footer visible: `Cinthia Romina Vota - 2026`.
- Tamano fijo objetivo: `300 x 400 px`.
- Ventana no redimensionable.
- Ilustraciones locales alineadas a estado: inicio, foco, descanso, salida.
- Jerarquia: imagen, texto de estado, temporizador/progreso, controles.
- No cargar assets desde URLs remotas.

## 12. Criterios De Aceptacion MVP

- Al abrir, muestra `Starting` y luego `Inicio`.
- Desde `Inicio`, permite iniciar opciones nominales 15, 30 o 45.
- Temporizador muestra transcurrido, restante y progreso.
- Play/pause pausa y reanuda.
- Minimizar no pausa.
- Cancelar/finalizar sesion activa no cierra toda la app.
- 15 y 30 completadas llevan a descanso nominal.
- 45 completada vuelve al selector.
- El contador diario se deriva del registro local.
- Descanso vuelve a `Inicio` al finalizar o saltearse.
- Sesiones y descanso finalizan por duracion real del audio local.
- Audio se reproduce desde archivos locales.
- No hay contenido remoto, CDNs, YouTube, iframes, scripts remotos ni assets externos en runtime.
- La build empaquetada no usa `security.csp = null`.
- Footer visible `Cinthia Romina Vota - 2026`.
- Ventana fija `300 x 400`, no redimensionable.
- Cerrar con sesion activa registra interrupcion sin modal pesado.
