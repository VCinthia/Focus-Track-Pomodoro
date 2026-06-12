# Master Plan - Widget Pomodoro

Date: 2026-06-12
Status: P9-W6 Rounded Key Icon Applied
Owner: `CinthiaRV`

Source docs:

- `docs/DOCUMENTACION_APP.md`
- `docs/prd/prd.md`
- `docs/security-baseline.md`
- `docs/engineering-readiness.md`
- `docs/post-mvp-ui-redesign-inputs.md`
- `docs/figma-redesign-flow.md`
- `docs/adr/0001-tauri-react-typescript-npm.md`
- `docs/adr/0002-local-first-session-storage.md`
- `docs/adr/0003-session-timer-audio-state-machine.md`
- `docs/adr/0004-fixed-tauri-widget-window.md`
- `docs/adr/0005-figma-guided-sequential-focus-flow.md`
- `docs/adr/0006-distribution-hardening.md`

## 1. Goal

Implementar un widget Pomodoro local-first con Tauri + React + TypeScript + npm, experiencia compacta, offline y guiada para sesiones nominales 15/30/45 con audio local, descanso y registro diario. Todo trabajo Tauri queda sujeto a capabilities minimas, permissions explicitas y scopes restringidos.

## 2. Current Program State

P6 fue cerrado con evidencia:

- Audio activo de foco/descanso arranca con fade-in de aproximadamente 2 segundos.
- Completar, cancelar, finalizar, saltear descanso y cerrar con sesion activa aplican fade-out de aproximadamente 2 segundos antes de detener el audio.
- P8-W7 reemplaza el marco nativo por una barra propia `✨ Focus Track` con boton `-` para minimizar.
- La accion visible `Finalize session` finaliza solo la sesion actual.
- El cierre desde la `x` propia y el control interno finalizan la sesion activa, bajan el audio y ejecutan salida Tauri explicita sin dejar proceso residual.
- `npm test` pasa con 11 archivos de test y 48 tests.
- `npm run build` pasa.
- `cargo check` pasa desde PowerShell normal.
- Smoke Tauri dev abre la app desde Build Tools, `CloseMainWindow` retorna true, el proceso sale y no quedan procesos residuales.
- `npm run tauri build` pasa desde PowerShell normal y regenera exe, MSI y NSIS.
- P9-W3 valida la instalacion local actualizada desde el NSIS generado.

P5 fue cerrado con evidencia:

- `npm test` pasa con 11 archivos de test y 45 tests.
- `npm run tauri build` pasa desde Build Tools con Rust en `PATH` y ScopeCppSDK en `INCLUDE`.
- Build release genera `src-tauri/target/release/widget-pomodoro.exe`.
- Build release genera bundles instalables:
  - `src-tauri/target/release/bundle/msi/Widget Pomodoro_0.1.0_x64_en-US.msi`
  - `src-tauri/target/release/bundle/nsis/Widget Pomodoro_0.1.0_x64-setup.exe`
- Smoke release abre `Widget Pomodoro`, responde y queda sin procesos residuales luego del cierre controlado.
- Smoke Tauri dev abre la app desde Build Tools y queda sin procesos residuales luego del cierre controlado.
- Security-first grep sin `Cargo.lock` solo reporta schema Tauri y `devUrl` localhost; no hay runtime remoto, telemetria ni updater automatico.
- Capabilities siguen en minimo privilegio con `permissions: ["core:default"]`; no hay filesystem amplio ni scopes home/downloads/desktop/documents.
- P9-W1 resolvio CSP estricta para build empaquetada; code signing queda como hardening previo a distribucion externa formal, no como blocker para MVP local.

P7 fue cerrado como intake del redisenio UI post-MVP:

- Los PDFs de Figma estan disponibles en `resources/figma/`.
- `docs/figma-redesign-flow.md` documenta los 11 frames, rutas por seleccion, controles y motion.
- `docs/post-mvp-ui-redesign-inputs.md` documenta los inputs recibidos y decisiones confirmadas.
- `docs/adr/0005-figma-guided-sequential-focus-flow.md` acepta el rail secuencial como estrategia post-MVP.

P8 queda cerrado con el redisenio Figma implementado:

- P8-W1 completo: modelo de sesion, controles nuevos y persistencia del rail `15 -> 30 -> 45`.
- P8-W2 completo: UI React/CSS por frames Figma, descanso reutilizable y smoke visual `300 x 400`.
- P8-W7 completo: ventana Tauri frameless con barra propia `✨ Focus Track`, controles `-` y `x` derivados de piezas graficas y permissions explicitas de ventana.
- P8-W3 completo: motion accesible, smoke desktop, build release y smoke release.
- P8-W4 completo: correccion visual contra PDFs reales, assets derivados locales, sin `x` interna ni botones de texto ajenos al diseno; release Tauri regenerado.
- P8-W5 completo: start visible aproximadamente 2 segundos, foco inicial con interlude no forzado por boton unico, descanso vuelve al selector completo, completed vuelve al selector despues de aproximadamente 3 segundos, piezas graficas documentadas y assets derivados actualizados.
- P8-W6 completo: `interlude session.mp3` reemplazado por un clip local verificado de 7 segundos y transiciones de foco sincronizadas con esa duracion.

P9 inicia hardening de distribucion:

- P9-W1 completo: `security.csp = null` se reemplaza por CSP de produccion local-only.
- P9-W1 completo: `devCsp` separa los permisos de desarrollo para Vite `localhost:1420` y WebSocket HMR.
- P9-W1 completo: code signing queda documentado como requisito de distribucion formal sin certificados ni secretos en Git.
- P9-W2 completo: code signing queda definido para Authenticode/SignTool, con override local/CI no versionado y verificacion de exe, MSI y NSIS.
- P9-W3 completo: entorno Visual Studio/Windows SDK reparado, build Tauri release validada desde PowerShell normal e instalacion local actualizada con NSIS.
- P9-W4 completo: identidad distribuida `Focus Track`, binario `focus-track.exe`, version `0.1.1` e icono propio Tauri regenerado.
- P9-W5 completo: icono distribuido reemplazado por la ilustracion de llave de `resources/img/key.jpg`, normalizada en `resources/app-icon-source.png`, version `0.1.2`.
- P9-W6 completo: icono de llave suavizado con bordes redondeados y esquinas transparentes, version `0.1.3`.

P5-W1 fue cerrado con evidencia:

- La suite automatizada queda consolidada en 11 archivos y 45 tests.
- Tests de state machine, timer, audio, session log, store local, cierre, planes/assets y controles criticos de UI pasan.
- Reglas `15`, `30`, `45` y descanso `5` quedan cubiertas, incluyendo descanso real `00:05:50.87`.
- Play/pause, skip break, cancelar y close quedan cubiertos por tests automatizados o documentados como smoke final en P6-W1 para comportamiento desktop.
- Checks estaticos security-first agregados verifican ausencia de runtime remoto, servicios no permitidos y filesystem amplio en capabilities.
- `npm test`, `npm run build` y greps security-first pasan con falsos positivos documentados (`Cargo.lock`, schema/devUrl localhost, `scopeguard`).

P4 fue cerrado con evidencia:

- Los cinco MP3 locales estan verificados en `resources/pomodoro-session-audios/`.
- `vite.config.ts` sirve `resources/` como assets locales para evitar duplicar audios grandes y no ampliar filesystem scopes.
- 15/30/45 estan mapeados a audios de foco, `5 minutes rest session.mp3` a descanso y `interlude session.mp3` a transicion.
- Controlador de audio testeable agregado en `src/domain/audio/`.
- Integracion de player agregada en `src/features/player/`, con play, pause y stop sincronizados desde handlers de usuario y estado de sesion.
- El timer de foco usa metadata real del audio cuando esta disponible y conserva fallback verificado cuando el runtime no expone metadata.
- Registro local versionado agregado en `src/domain/sessionLog/` con tipo de sesion, etiqueta nominal, audio local, duracion planificada real, outcome, timestamps y `countsAsCompleted`.
- Store app-owned agregado en `src/infrastructure/store/` usando `localStorage` del WebView bajo `widget-pomodoro.session-log.v1`.
- El contador compacto `Focus today: N` deriva de sesiones de foco completadas persistidas para el dia local.
- Cancelar, cerrar con sesion activa/transicion y saltear descanso producen resultados persistibles; descanso salteado queda `skipped`.
- `npm test -- audio`, `npm test`, `npm run build` y `npm run tauri dev` pasan para P4-W1.
- `npm test -- sessionLog`, `npm test -- close`, `npm test`, `npm run build` y smoke visual local pasan para P4-W2.
- No se agregaron permisos Tauri ni scopes filesystem; la capability sigue en `core:default`.

P3 fue cerrado con evidencia:

- Layout React/CSS compacto orientado a `300 x 400` implementado para pantallas MVP existentes.
- Footer inicialmente visible `CinthiaRV - 2026`; P8-W7 polish lo actualiza a `Cinthia Romina Vota - 2026`.
- Asset visual local organizado bajo `src/assets/`.
- Smoke visual cubrio selector, transicion a foco, foco activo, transicion a descanso, descanso activo y vuelta al selector.
- Ventana Tauri final configurada en `300 x 400`, no redimensionable y no maximizizable.
- Controles compactos de minimizar, finalizar sesion y cerrar app conectados desde React.
- Minimizar no pausa la sesion; finalizar sesion vuelve al selector; cerrar app marca interrupcion y entra en salida.
- `@tauri-apps/api` agregado como API oficial de Tauri para controles de ventana; P8-W7 agrega solo permissions explicitas de ventana para minimizar y drag, sin plugins, shell, dialog ni filesystem amplio.
- `npm run build`, `npm test`, `npm run tauri dev` y checks de contenido remoto/capabilities pasan.

P2 fue cerrado con evidencia:

- State machine de sesion implementada y testeada.
- Temporizador derivado desde timestamps y `sessionDuration` implementado y testeado.
- Pausa/reanudacion congela y reanuda progreso acumulado.
- Descanso cubre duracion no exacta `00:05:50.87`.
- Flujo React minimo permite seleccionar foco, transicionar, pausar, reanudar, completar, cancelar y saltear descanso.
- `npm test -- session`, `npm test -- timer` y `npm run build` pasan.
- No se agregaron dependencies, runtime remoto ni permissions Tauri en P2-W2.

P1 fue cerrado con evidencia:

- Git existe.
- Scaffold Tauri/React/TypeScript/npm existe.
- `package.json`, `src/`, `src-tauri/` existen.
- `node_modules/` y `dist/` existen.
- `npm run build` pasa.
- `npm run tauri dev` abre la ventana base desde el entorno Build Tools documentado en `docs/engineering-readiness.md`.
- El scaffold inicial no habilita remote capabilities, updater, shell/open, dialog, filesystem amplio ni permisos no usados.
- Docs originales se perdieron y fueron restaurados.
- Audios estan presentes actualmente en `resources/pomodoro-session-audios/`.

Por lo tanto, el MVP funcional queda cerrado, P7 deja documentado el handoff visual, P8 cierra la implementacion post-MVP, P9-W1 endurece CSP para builds empaquetadas, P9-W2 define code signing y P9-W3 valida el entorno local reparado. Los gaps que siguen vivos para distribucion externa quedan documentados: adquirir certificado/proveedor de firma y ejecutar firma real.

## 3. Execution Contract

- Modo de ejecucion: Markdown local.
- GitHub issues: no requeridos para el arranque.
- Branch sugerida por wave: `pomodoro/p<n>-w<m>-<slug>`.
- No avanzar a la siguiente fase sin cumplir gates de la fase previa.
- Toda wave debe actualizar docs si cambia realidad tecnica.

## 4. Non-Negotiable Rules

1. Usar Tauri + React + TypeScript + npm.
2. Mantener MVP local-first y offline.
3. Ventana final fija `300 x 400`, no redimensionable.
4. Contador diario derivado desde registro local.
5. Separar pausa, cancelacion y cierre.
6. Duracion efectiva desde audio local asociado.
7. Opciones visibles `15`, `30`, `45` y descanso `5` son etiquetas nominales.
8. No CDNs, YouTube, iframes, scripts remotos, assets externos, backend remoto ni telemetria.
9. No filesystem amplio, updater automatico ni comandos nativos no justificados.
10. Dependencias adicionales requieren justificacion.
11. El redisenio post-MVP debe respetar `resources/figma/` y `docs/figma-redesign-flow.md`.

## 5. Phases

1. P1 - Tooling y scaffold.
2. P2 - Flujo de sesion y temporizador.
3. P3 - UI, ventana y assets visuales.
4. P4 - Audio local y persistencia.
5. P5 - Verificacion y release.
6. P6 - Finalizacion del MVP.
7. P7 - Intake de rediseno UI post-MVP.
8. P8 - Implementacion de redisenio Figma.
9. P9 - Hardening de distribucion.

## 6. Sub-Plans

- [x] P1. Tooling y scaffold
  - `docs/plans/pomodoro-p1-tooling-scaffold-plan.md`
  - Cerrar scaffold existente con evidencia, security baseline y readiness actualizado.

- [x] P2. Flujo de sesion y temporizador
  - `docs/plans/pomodoro-p2-session-flow-plan.md`
  - Implementar state machine, timer derivado desde audio local y reglas 15/30/45/break.

- [x] P3. UI, ventana y assets visuales
  - `docs/plans/pomodoro-p3-ui-window-assets-plan.md`
  - Construir experiencia visual compacta, ventana final fija y assets locales.

- [x] P4. Audio local y persistencia
  - `docs/plans/pomodoro-p4-audio-persistence-plan.md`
  - P4-W1 completo: audios locales y controlador sincronizado con timer.
  - P4-W2 completo: persistencia local, contador diario y cierre con sesion activa persistido.

- [x] P5. Verificacion y release
  - `docs/plans/pomodoro-p5-verification-release-plan.md`
  - P5-W1 completo: pruebas MVP consolidadas y checks estaticos agregados.
  - P5-W2 completo: smoke Tauri final, build release, artefactos localizados y documentacion final.

- [x] P6. Finalizacion del MVP
  - `docs/plans/pomodoro-p6-mvp-finalization-plan.md`
- P6-W1 completo: fade de volumen, simplificacion de controles y fix de cierre desde el marco.

- [x] P7. Intake de rediseno UI post-MVP
  - `docs/plans/pomodoro-p7-post-mvp-ui-redesign-plan.md`
  - P7-W1 completo: documentar PDFs de Figma, assets, tokens, copy, flujo y reglas de entrega.

- [x] P8. Implementacion de redisenio Figma
  - `docs/plans/pomodoro-p8-figma-guided-redesign-plan.md`
  - P8-W1 completo: modelo de estado secuencial, controles nuevos, timer efectivo de descanso y persistencia.
- P8-W2 completo: UI de frames Figma implementada como CSS nativo local con smoke visual `300 x 400`.
- P8-W7 completo: marco propio `✨ Focus Track` y ventana Tauri sin decoraciones nativas.
  - P8-W3 completo: motion, smoke desktop, build release y smoke release.
  - P8-W4 completo: fidelidad visual corregida contra los PDFs locales y release Tauri regenerado.
  - P8-W5 completo: fidelidad/flujo pulidos con piezas graficas, selector libre post-descanso y completed auto-return.
  - P8-W6 completo: duracion local de interlude verificada en 7 segundos y timing de transiciones de foco sincronizado.

- [ ] P9. Hardening de distribucion
  - `docs/plans/pomodoro-p9-distribution-hardening-plan.md`
  - P9-W1 completo: CSP estricta para build empaquetada y readiness de code signing documentado.
  - P9-W2 completo: code signing definido con certificado externo, override local/CI no versionado y verificacion SignTool.
  - P9-W3 completo: PowerShell normal, release Tauri e instalacion local validados despues de reparar SDK.
  - P9-W4 completo: nombre/icono de app distribuidos pulidos como `Focus Track`.
  - P9-W5 completo: icono final reemplazado por la imagen de llave provista por la usuaria.
  - P9-W6 completo: bordes del icono de llave redondeados.
  - Pendiente: adquirir certificado/proveedor y firmar artefactos reales.

## 7. Exit Criteria

El programa termina solo cuando:

- MVP cumple PRD.
- App inicia, corre, pausa, completa, descansa, registra y cierra correctamente.
- En MVP actual, 15/30 completados abren descanso y 45 vuelve al selector.
- En P8 post-MVP, seleccionar `15` o `30` lleva a descanso y vuelve al selector completo; seleccionar `45` muestra frame 10 y vuelve al selector despues de aproximadamente 3 segundos.
- Las transiciones hacia foco esperan el interlude local verificado de 7 segundos antes de iniciar el audio activo.
- Duracion efectiva viene del audio local.
- Contador diario deriva del registro local.
- Ventana final `300 x 400`, fija, frameless y minimizable desde la barra propia.
- Audio local reproduce foco y descanso.
- No hay runtime remoto, telemetry, backend ni updater.
- Build empaquetada usa CSP no nula y local-only.
- Capabilities/permissions/scopes son minimos y documentados.
- Filesystem no concede home/downloads/desktop/documents/full access.
- Tests y smoke checks de P5 pasan.
- Build Tauri genera artefacto verificable.
- P6 cierra el ultimo tramo funcional del MVP.
- P7 deja documentado el handoff visual post-MVP.
- P8 implementa el flujo Figma post-MVP, sus transiciones y el polish P8-W5.
- P9-W1 implementa CSP estricta antes de distribucion externa formal.
- P9-W2 define la ruta de code signing sin versionar secretos.
- P9-W3 valida que el entorno local compile y empaquete Tauri desde PowerShell normal.
- P9-W4 valida que la identidad distribuida use `Focus Track`, `focus-track.exe` e icono propio.
- P9-W5 valida que el icono distribuido use la imagen de llave provista por la usuaria.
- P9-W6 valida que el icono de llave use bordes redondeados.

Estado del roadmap: P5 dejo validada la base de release; P6 cierra el MVP funcional; P7 documenta el handoff visual post-MVP; P8 cierra el redisenio Figma con motion accesible, smoke desktop, release build y polish de flujo/fidelidad P8-W5; P9-W1 endurece CSP; P9-W2 define code signing; P9-W3 valida el entorno local reparado; P9-W4 pule identidad de app; P9-W5 aplica el icono de llave; P9-W6 redondea el icono y deja pendiente solo adquirir certificado/proveedor y firmar artefactos reales.

## 8. Canonical Validation

```powershell
npm install
npm run build
npm test
npm run tauri dev
npm run tauri build
rg -n "https://|http://|youtube|iframe|cdn|script src|telemetry|updater" src src-tauri package.json
rg -n "capabilities|permissions|scope|fs:" src-tauri
```
