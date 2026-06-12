# Engineering Readiness - Widget Pomodoro

Date: 2026-06-12
Status: P9-W6 Rounded Key Icon Applied

## Verdict

La base del MVP local esta estable con scaffold Tauri + React + TypeScript + npm. Las waves `P1-W1`, `P1-W2`, `P2-W1`, `P2-W2`, `P3-W1`, `P3-W2`, `P4-W1`, `P4-W2`, `P5-W1`, `P5-W2`, `P6-W1`, `P7-W1`, `P8-W1`, `P8-W2`, `P8-W3`, `P8-W4`, `P8-W5`, `P8-W6`, `P8-W7`, `P9-W1`, `P9-W2`, `P9-W3`, `P9-W4`, `P9-W5` y `P9-W6` estan cerradas con evidencia documental. Para P8-W7 pasan `npm test`, `npm run build`, smoke visual `300 x 400` y build Tauri release; la app usa barra propia `✨ Focus Track` sin marco nativo visible. P9-W1 reemplaza `security.csp = null` por CSP estricta de produccion y `devCsp` separado para desarrollo. P9-W2 define code signing real sin versionar secretos. P9-W3 valida el entorno local reparado, build release desde PowerShell normal e instalacion local actualizada. P9-W4 reemplaza el nombre distribuido `Widget Pomodoro`/`widget-pomodoro.exe` por `Focus Track`/`focus-track.exe`. P9-W5 reemplaza el icono abstracto por la ilustracion de llave provista por la usuaria y P9-W6 redondea sus bordes con esquinas transparentes en `0.1.3`. El redisenio Figma post-MVP queda implementado y verificado.

P8-W4 corrige una divergencia visual detectada despues del cierre inicial: la UI runtime ahora usa assets locales derivados de los PDFs Figma, elimina la `x` interna y reemplaza botones de texto ajenos al diseno por controles circulares con labels accesibles.

P8-W5 pule divergencias posteriores: frame start visible aproximadamente 2 segundos, transiciones de foco con tiempo perceptible para `interlude session.mp3`, descanso vuelve al selector completo, frame completed vuelve al selector despues de aproximadamente 3 segundos, iconos circulares salen de `piezas graficas.docx` como assets derivados y goodbye usa `GoodBye 🎐`.
P8-W7 implementa el analisis de marco propio: la ventana Tauri queda sin decoraciones nativas y la app usa una barra `✨ Focus Track` con `Finalize session`, `-` minimizar y `x` cerrar derivados de las piezas graficas.

P8-W6 reemplaza `interlude session.mp3` por el clip local `0:00` a `0:07`, declara la duracion verificada de 7 segundos y hace que las transiciones hacia foco esperen esa duracion antes de iniciar el audio activo.

P9-W1 endurece la superficie de distribucion: la build empaquetada permite solo UI local, Tauri IPC y asset protocol local por CSP; Tauri dev mantiene una CSP separada para Vite en `localhost:1420`; code signing real queda como pendiente de distribucion formal porque requiere certificado y secretos fuera de Git.

P9-W2 define code signing: Authenticode/SignTool para exe, MSI y NSIS, certificado externo con private key fuera de Git, `src-tauri/tauri.windows.conf.json` local/CI no versionado y verificacion `signtool verify /pa /v` para cada artefacto.

P9-W3 cierra el cleanup local de entorno: Visual Studio Community 2026 stable e Insiders aparecen completos, `cargo check --manifest-path src-tauri/Cargo.toml` pasa desde PowerShell normal, `npm run tauri build` pasa sin `VsDevCmd` y la app instalada entonces en `%LOCALAPPDATA%\Widget Pomodoro` fue actualizada con el NSIS recien generado. P9-W4 supersede esa instalacion con `%LOCALAPPDATA%\Focus Track\focus-track.exe`.

P9-W4 cierra la identidad de distribucion: `productName` y titulo Tauri pasan a `Focus Track`, el paquete Rust/npm pasa a `focus-track`, la version pasa a `0.1.1` y el `identifier` se conserva como `com.cinthiarv.widgetpomodoro` para continuidad de upgrade y storage.

P9-W5 cierra el ajuste visual del icono: la version pasa a `0.1.2`, `resources/img/key.jpg` queda como fuente original, `resources/app-icon-source.png` como fuente normalizada `1024 x 1024` y los iconos Tauri se regeneran desde esa imagen de llave.

P9-W6 cierra el ajuste final del icono: la version pasa a `0.1.3`, `resources/app-icon-source.png` conserva la llave pero usa una mascara con bordes redondeados y alpha transparente, y los iconos Tauri se regeneran desde esa fuente.

Decision de entorno para desarrollo Tauri local:

- PowerShell normal queda validado para `cargo check` y `npm run tauri build` despues de reparar Visual Studio/Windows SDK.
- El Developer Command Prompt o `VsDevCmd` queda como fallback historico si el SDK local vuelve a romperse, no como requisito actual.
- Para usar `cl`, `link` o `signtool` directamente en terminal generica puede seguir siendo preferible abrir Developer PowerShell; Tauri/Rust ya resuelven MSVC via la instalacion de Visual Studio.

## Current Repository State Observed

El folder `E:\02.FreelanceProjects\Pomodoro` ahora es un repositorio Git.

Existen:

- `.git/`
- `package.json`
- `package-lock.json`
- `src/`
- `src-tauri/`
- `node_modules/`
- `dist/`

El documento de producto fue restaurado en:

- `docs/DOCUMENTACION_APP.md`

El redisenio post-MVP queda documentado en:

- `docs/figma-redesign-flow.md`
- `docs/post-mvp-ui-redesign-inputs.md`
- `docs/adr/0005-figma-guided-sequential-focus-flow.md`
- `docs/plans/pomodoro-p8-figma-guided-redesign-plan.md`

## Current Scaffold Evidence

`package.json`:

- App: `focus-track`
- Scripts: `dev`, `build`, `preview`, `test`, `tauri`
- Dependencies: `react`, `react-dom`
- Dependency added by P3-W2: `@tauri-apps/api`, official Tauri frontend API now used for close-request handling, app-owned minimize, app-owned drag region and the explicit app-exit command bridge.
- Dev dependencies: `@tauri-apps/cli`, `@vitejs/plugin-react`, `typescript`, `vite`, `vitest`, React types.
- `vitest` is dev-only and was added for P2-W1 reducer unit tests because the scaffold did not include a test runner.

`src-tauri/tauri.conf.json` observado:

- `productName`: `Focus Track`
- `identifier`: `com.cinthiarv.widgetpomodoro`
- `devUrl`: `http://localhost:1420`
- `frontendDist`: `../dist`
- Ventana `main` esta en `300 x 400`, no redimensionable y no maximizizable.
- `security.csp` esta configurada con CSP de produccion local-only.
- `security.devCsp` esta configurada para Tauri dev con Vite localhost/HMR.

`src-tauri/capabilities/default.json` observado:

- Ventana: `main`
- Permissions: `core:default`

`src/App.tsx` observado:

- Layout React/CSS compacto por frames Figma para seleccionar foco, transicionar, pausar, reanudar, completar, avanzar, detener, descartar y finalizar.
- Contador visible `Focus today: N` derivado del registro local persistido.
- Footer visible `Cinthia Romina Vota - 2026`.
- Control visible `Finalize session` para finalizar solo la sesion actual y control de cierre de app.
- P8-W7 usa una barra propia `✨ Focus Track`; minimizar queda cubierto por el boton propio `-`.
- P8-W2 implementa los frames como UI React/CSS nativa; los PDFs locales siguen como referencia canonica, no como runtime UI embebido.
- P8-W3 implementa transiciones CSS locales de `260ms` entre frames y desactiva movimiento bajo `prefers-reduced-motion: reduce`.
- P8-W4 agrega `resources/figma-assets/` con recortes de arte derivados de los PDFs y corrige controles visibles para alinearlos con Figma.
- P8-W5 aumenta la legibilidad del footer, redondea `Finalize session`, centra controles con iconos derivados del DOCX y documenta la viabilidad de marco propio.
- P8-W7 desactiva las decoraciones nativas Tauri y agrega controles propios `-`/`x` derivados del DOCX con permisos explicitos `core:window:allow-minimize` y `core:window:allow-start-dragging`.
- P8-W7 polish actualiza el footer a `Cinthia Romina Vota - 2026`, unifica las transiciones de foco con `Focus mode begins in 3... 2... 1` y balancea el espaciado de `Starting`/`GoodBye`.

`src/domain/timer/` observado:

- Timer derivado desde timestamps y `sessionDuration`.
- Formato `MM:SS` y `-MM:SS`.
- Pausa/reanudacion con progreso acumulado.

`src/domain/audio/` observado:

- Controlador de audio local testeable para cargar, reproducir, pausar y detener un unico elemento `Audio`.
- Fade-in y fade-out de aproximadamente 2 segundos cubiertos por pruebas del controlador.
- Resolucion de duracion desde metadata real del audio con fallback verificado.

`src/features/player/` observado:

- Hook de integracion de audio con el flujo de sesion.
- Play, pausa, stop, fade-out y cambios de pista conectados desde handlers de usuario, estado de sesion y cierre de app.

`src/domain/sessionLog/` observado:

- Formato local versionado para registros con tipo de sesion, etiqueta nominal, audio local, duracion planificada real, duracion efectiva por timestamps, outcome, timestamps y `countsAsCompleted`.
- Contador diario derivado de sesiones de foco completadas del dia local.
- Pruebas cubren foco completado, foco interrumpido, descanso salteado, parsing y conteo diario.

`src/infrastructure/store/` observado:

- Store local app-owned usando `localStorage` del WebView bajo `widget-pomodoro.session-log.v1`.
- Deduplicacion por `SessionResult.id`.
- Sin plugin Tauri store en MVP porque no se requiere filesystem ni permisos adicionales para este volumen de datos.

`vite.config.ts` observado:

- `publicDir: "resources"` expone los MP3 locales bajo `/pomodoro-session-audios/...` sin duplicarlos ni requerir filesystem scopes.

## Current Audio Inventory

Los audios estan presentes en `resources/pomodoro-session-audios/`:

- `resources/pomodoro-session-audios/15 minutes session.mp3`
- `resources/pomodoro-session-audios/30 minutes session.mp3`
- `resources/pomodoro-session-audios/45 minutes session.mp3`
- `resources/pomodoro-session-audios/5 minutes rest session.mp3`
- `resources/pomodoro-session-audios/interlude session.mp3`

Descanso confirmado por planificacion:

- `5 minutes rest session.mp3`
- Duracion esperada: `00:05:50.87`

Interlude confirmado por P8-W6:

- `interlude session.mp3`
- Duracion esperada: `00:00:07.00`

Mapeo P4-W1:

- `15`, `30` y `45` usan sus audios de foco correspondientes.
- Descanso usa `5 minutes rest session.mp3`.
- Transicion usa `interlude session.mp3` y las transiciones hacia foco esperan su duracion verificada.
- Foco usa metadata real del audio cuando el runtime la expone; si no, mantiene fallback verificado.

## Current Figma Inventory

Los PDFs post-MVP estan presentes en `resources/figma/`:

- `1- Start.pdf`
- `2- Inicio.pdf`
- `3- 15 minutes.pdf`
- `4 and 7- 5 minutes reset.pdf`
- `5- Transition 1.pdf`
- `6- 30 minutes.pdf`
- `8- Transition 2.pdf`
- `9- 45 minutes.pdf`
- `10- Session completed.pdf`
- `11- Exit when finalize session.pdf`

Todos los PDFs son de una pagina y `300 x 400`.

Piezas graficas adicionales disponibles:

- `resources/figma/piezas graficas.docx`
- `resources/figma/piezas graficas.pdf`

Decision P8-W5:

- El DOCX es la fuente mas practica para extraer piezas discretas porque expone PNGs bajo `word/media/`.
- El PDF sirve como revision visual, pero no como fuente primaria de extraccion por nombres estables.
- Los nuevos runtime assets derivados se guardan en `resources/figma-assets/`; los archivos `piezas graficas.*` permanecen como referencias no trackeadas salvo decision explicita.

Mapa canonico:

- `docs/figma-redesign-flow.md`

## Tooling Status

Validado con evidencia fresca:

| Tool | Estado | Version / evidencia |
|---|---|---|
| Node.js | Disponible | `v24.14.0` |
| npm | Disponible | `11.13.0` |
| npx | Disponible | `11.13.0` |
| Git | Disponible | `git version 2.54.0.windows.1` |
| rustup | Disponible en PowerShell normal | `C:\Users\cinth\.cargo\bin\rustup.exe` |
| rustc | Disponible en PowerShell normal | `C:\Users\cinth\.cargo\bin\rustc.exe` |
| cargo | Disponible en PowerShell normal | `C:\Users\cinth\.cargo\bin\cargo.exe` |
| WebView2 Runtime | Disponible | `148.0.3967.96` |
| Visual Studio Community 2026 | Completo y launchable | `C:\Program Files\Microsoft Visual Studio\18\Community` |
| Visual Studio Community 2026 Insiders | Completo y launchable | `C:\Program Files\Microsoft Visual Studio\18\Insiders` |
| MSVC/Windows SDK para Tauri | Disponible via deteccion de Visual Studio | `cargo check --manifest-path src-tauri\Cargo.toml` pasa desde PowerShell normal |

Resultado P9-W3:

- `cargo check --manifest-path src-tauri\Cargo.toml`: passed from plain PowerShell.
- `npm run tauri build`: passed from plain PowerShell and regenerated exe, MSI and NSIS.
- The old Build Tools/ScopeCppSDK command remains useful only as troubleshooting fallback.

## Open Gaps

- P8-W1 implemento el rail Figma post-MVP a nivel state/control, incluyendo rutas desde `15`, `30` y `45`.
- P8-W1 implemento `Finalize session` como completar, contar y navegar al goodbye frame.
- P8-W1 mantiene `Relax: 5 minutes` como copy y muestra el timer efectivo del descanso de `00:00` a `05:51`.
- P8-W2 reemplazo el layout visual por frames React/CSS basados en el mapa Figma, con smoke visual `300 x 400`.
- P8-W3 cerro motion final, smoke desktop Tauri, build release y smoke release.
- P8-W5 cierra el polish de fidelidad/flujo antes de P9: selector libre post-descanso, completed auto-return, iconos de piezas graficas y analisis de marco nativo vs marco propio documentado.
- P8-W7 implementa el marco propio antes de P9: barra `✨ Focus Track`, ventana sin decoraciones nativas, botones propios `-` y `x`, drag region y permissions explicitas de ventana.
- P9-W3 valida PowerShell normal para compilar Tauri despues de reparar Visual Studio/Windows SDK.
- Distribucion externa formal todavia requiere adquirir certificado/proveedor de firma y ejecutar una build firmada.

P8-W7 verification:

- `npm test`: passed, 14 test files and 58 tests.
- `npm run build`: passed.
- Browser/CDP smoke at `300 x 400`: selector and focus 15 rendered with the app-owned `✨ Focus Track` titlebar and no overflow.
- Browser/CDP polish smoke at `300 x 400`: `Starting` and `GoodBye` have balanced image, label and footer spacing, with no overflow.
- `npm run tauri build`: passed from the documented Build Tools environment and regenerated release exe, MSI and NSIS.
- Release desktop smoke: `-` minimized, `x` closed through the safe close path and no residual `widget-pomodoro` process remained.
- 2026-06-09 recheck on `1a60995`: `npm test`, `npm run build`, `npm run tauri build` and release desktop smoke passed; Start Menu and pinned taskbar shortcuts point at `src-tauri\target\release\widget-pomodoro.exe`.

P9-W1 verification:

- `npm test`: passed, 14 test files and 59 tests.
- `npm run build`: passed.
- URL grep outside `src-tauri/Cargo.lock` reports only the Tauri schema, `devUrl` localhost and documented CSP-local sources (`asset.localhost`, `ipc.localhost`, Vite localhost/HMR); no remote runtime source appears in `src`.
- Capability/filesystem grep reports only existing `core:window` permissions and `scopeguard` in `Cargo.lock`; no `fs:` or broad filesystem scope was added.
- `npm run tauri build`: passed from the documented Build Tools environment and regenerated release exe, MSI and NSIS.
- Release desktop smoke opened `src-tauri/target/release/widget-pomodoro.exe`, rendered the selector under packaged CSP, closed through the app-owned `x`, exited with code `0` and left no residual `widget-pomodoro` process.

P9-W2 verification:

- Code-signing decision documented in `docs/distribution-code-signing.md`.
- `.gitignore` excludes local signing material and `src-tauri/tauri.windows.conf.json`.
- Final command evidence lives in `docs/plans/waves/pomodoro-p9-w2-code-signing-definition-wave.md`.

P9-W3 verification:

- `cargo check --manifest-path src-tauri\Cargo.toml`: passed from plain PowerShell.
- `npm test`: passed, 14 test files and 59 tests.
- `npm run build`: passed.
- `npm run tauri build`: passed from plain PowerShell and regenerated `widget-pomodoro.exe`, MSI and NSIS.
- NSIS install/update: `Widget Pomodoro_0.1.0_x64-setup.exe /S` exited `0`.
- Installed app smoke: `%LOCALAPPDATA%\Widget Pomodoro\widget-pomodoro.exe` launched, rendered `✨ Focus Track` and selector, screenshot saved at `C:\Users\cinth\AppData\Local\Temp\pomodoro-installed-current-smoke.png`, then closed without leaving a residual process.

P9-W4 verification:

- `cargo check --manifest-path src-tauri\Cargo.toml`: passed.
- `npm test`: passed, 14 test files and 59 tests.
- `npm run build`: passed.
- `npm run tauri build`: passed and generated `focus-track.exe`, `Focus Track_0.1.1_x64_en-US.msi` and `Focus Track_0.1.1_x64-setup.exe`.
- P9-W4 icon source was tracked at `resources/app-icon-source.svg`; P9-W5 later replaced the active icon source with `resources/img/key.jpg` and `resources/app-icon-source.png`.
- NSIS install/update: `Focus Track_0.1.1_x64-setup.exe /S` exited `0`.
- Old installed `Widget Pomodoro 0.1.0`, old generated `widget-pomodoro.exe` artifacts and the stale `widget-pomodoro.lnk` Start Menu shortcut were removed.
- Installed app smoke: `C:\Users\cinth\AppData\Local\Focus Track\focus-track.exe` launched, rendered `✨ Focus Track` and selector, showed the new icon in the taskbar, screenshot saved at `C:\Users\cinth\AppData\Local\Temp\focus-track-installed-smoke.png`, then closed without leaving residual `focus-track` or `widget-pomodoro` processes.

P9-W5 verification:

- Source image `resources/img/key.jpg`: inspected at `381 x 388`.
- Normalized icon source `resources/app-icon-source.png`: generated at `1024 x 1024` with cover-centered scaling.
- Manual visual check: `src-tauri/icons/32x32.png` and `src-tauri/icons/icon.png` show the key illustration centered.
- `cargo check --manifest-path src-tauri\Cargo.toml`: passed.
- `npm test`: passed, 14 test files and 59 tests.
- `npm run build`: passed.
- `npm run tauri build`: passed and generated `focus-track.exe`, `Focus Track_0.1.2_x64_en-US.msi` and `Focus Track_0.1.2_x64-setup.exe`.
- NSIS install/update: `Focus Track_0.1.2_x64-setup.exe /S` exited `0`.
- Installed app smoke: `C:\Users\cinth\AppData\Local\Focus Track\focus-track.exe` launched, Start Menu reported `Focus Track <com.cinthiarv.widgetpomodoro>`, the app closed cleanly and no residual `focus-track` or `widget-pomodoro` processes remained.

P9-W6 verification:

- Rounded normalized icon source `resources/app-icon-source.png`: generated at `1024 x 1024` with cover-centered scaling, draw rect `0,-10,1024,1043` and corner radius `210`.
- Manual visual check: `resources/app-icon-source.png` and `src-tauri/icons/32x32.png` show the key illustration with rounded corners.
- `cargo check --manifest-path src-tauri\Cargo.toml`: passed.
- `npm test`: passed, 14 test files and 59 tests.
- `npm run build`: passed.
- `npm run tauri build`: passed and generated `focus-track.exe`, `Focus Track_0.1.3_x64_en-US.msi` and `Focus Track_0.1.3_x64-setup.exe`.
- NSIS install/update: `Focus Track_0.1.3_x64-setup.exe /S` exited `0`.
- Installed app smoke: `C:\Users\cinth\AppData\Local\Focus Track\focus-track.exe` launched, Start Menu reported `Focus Track <com.cinthiarv.widgetpomodoro>`, the app closed cleanly and no residual `focus-track` or `widget-pomodoro` processes remained.

## Final Run Instructions

Desde `E:\02.FreelanceProjects\Pomodoro`:

```powershell
npm install
npm run dev
```

Para desarrollo o build desktop Tauri, usar PowerShell normal desde `E:\02.FreelanceProjects\Pomodoro`:

```powershell
cargo check --manifest-path src-tauri\Cargo.toml
npm run tauri dev
npm run tauri build
```

Si el SDK local vuelve a fallar, el comando historico con `VsDevCmd` documentado en waves anteriores puede usarse como fallback de diagnostico.

Artefactos finales P9-W6 generados:

- `src-tauri/target/release/focus-track.exe`
- `src-tauri/target/release/bundle/msi/Focus Track_0.1.3_x64_en-US.msi`
- `src-tauri/target/release/bundle/nsis/Focus Track_0.1.3_x64-setup.exe`

## Current Validation Commands

```powershell
npm test
npm run build
npm run tauri dev
npm run tauri build
rg -n "https://|http://|youtube|iframe|cdn|script src|telemetry|updater" src src-tauri package.json
rg -n "https://|http://|youtube|iframe|cdn|script src|telemetry|updater" src src-tauri package.json -g "!src-tauri/Cargo.lock"
rg -n "capabilities|permissions|scope|fs:" src-tauri
Get-ChildItem -LiteralPath resources\pomodoro-session-audios -File
```

## Current Validation Results

- P9-W3: `cargo check --manifest-path src-tauri\Cargo.toml` pasa desde PowerShell normal.
- P9-W3: `npm test` pasa; 14 archivos de test, 59 tests.
- P9-W3: `npm run build` pasa.
- P9-W3: `npm run tauri build` pasa desde PowerShell normal y regenera exe, MSI y NSIS.
- P9-W3: instalador NSIS local actualizo la instalacion previa `%LOCALAPPDATA%\Widget Pomodoro\widget-pomodoro.exe`; ese artefacto quedo supersedido y removido en P9-W4.
- P9-W4: `cargo check --manifest-path src-tauri\Cargo.toml`, `npm test`, `npm run build` y `npm run tauri build` pasan.
- P9-W4: identidad distribuida definida como `Focus Track`; binario `focus-track.exe`; icono default reemplazado por icono propio; instalacion local actualizada y smoke instalado pasa.
- P9-W5: icono distribuido actualizado desde `resources/img/key.jpg` y `resources/app-icon-source.png`; `cargo check`, `npm test`, `npm run build`, `npm run tauri build`, instalacion NSIS y smoke instalado pasan.
- P9-W6: icono de llave redondeado actualizado desde `resources/app-icon-source.png`; `cargo check`, `npm test`, `npm run build`, `npm run tauri build`, instalacion NSIS y smoke instalado pasan.
- P9-W2: code signing queda definido para Authenticode/SignTool, con certificados/secrets fuera de Git y verificacion de exe, MSI y NSIS.
- P9-W1: `npm test` pasa; 14 archivos de test, 59 tests.
- P9-W1: `npm run build` pasa.
- P9-W1: security grep sin `Cargo.lock` solo reporta schema Tauri, `devUrl` localhost y fuentes CSP locales documentadas.
- P9-W1: capability/filesystem grep no reporta `fs:` ni scopes amplios; solo permissions core de ventana y `scopeguard` en `Cargo.lock`.
- P9-W1: `npm run tauri build` pasa desde Build Tools y regenera exe, MSI y NSIS.
- P9-W1: smoke release abre el exe empaquetado, renderiza selector con `✨ Focus Track`, cierra con la `x` propia y no deja proceso residual.
- P8-W3: frame motion implementada con remount visual por `frameKind` y transicion CSS de `260ms` para opacity/transform.
- P8-W3: `prefers-reduced-motion: reduce` desactiva la transicion y el movimiento.
- P8-W3: `npm test` pasa; 12 archivos de test, 53 tests.
- P8-W3: `npm run build` pasa.
- P8-W3: `git diff --check` pasa con solo warnings esperados LF/CRLF de working copy.
- P8-W3: Chrome CDP smoke en viewport `300 x 400` cubre selector, foco 15, descanso, foco 30, descanso, foco 45 y goodbye; no detecta overflow de document, body ni elementos.
- P8-W3: Chrome CDP reduced-motion smoke reporta `0s` y `transform: none`.
- P8-W3: `cargo check --manifest-path src-tauri/Cargo.toml` pasa desde Build Tools con Rust en `PATH` y ScopeCppSDK en `INCLUDE`.
- P8-W3: smoke Tauri dev abre `widget-pomodoro.exe`, `CloseMainWindow` retorna true y no quedan procesos residuales.
- P8-W3: `npm run tauri build` pasa y genera release exe, MSI y NSIS.
- P8-W3: smoke release abre `src-tauri/target/release/widget-pomodoro.exe`, cierra via `CloseMainWindow` y no deja procesos residuales.
- P8-W3: remote-content grep sin `Cargo.lock` solo encuentra schema Tauri y `devUrl` localhost; no hay runtime remoto.
- P8-W3: capability/filesystem grep solo mantiene `permissions: ["core:default"]`; no hay `fs:` ni scopes amplios.
- P8-W4: `npm test` pasa; 12 archivos de test, 52 tests.
- P8-W4: `npm run build` pasa.
- P8-W4: Browser smoke en `300 x 400` valida selector y foco 15 sin `x` interna, sin botones de texto visibles `Complete`, `Pause`, `Resume`, `Stop`, `Back` o `Next`, y sin overflow.
- P8-W4: `npm run tauri build` pasa y regenera release exe, MSI y NSIS.
- P8-W5: `npm test` pasa; 12 archivos de test, 54 tests.
- P8-W5: `npm run build` pasa.
- P8-W5: Browser smoke confirma start visible hasta aproximadamente 1.5s y selector despues de aproximadamente 2.3s.
- P8-W5: smoke visual acelerado en `300 x 400` cubre selector, foco 15, descanso, retorno a selector completo, foco 45, completed, retorno a selector y finalize hacia `GoodBye 🎐`; no detecta overflow.
- P8-W5: Browser smoke confirma icono primario `icon-play.png -> icon-pause.png -> icon-play.png` al pausar y reanudar, con labels accesibles `Pause` y `Resume`.
- P8-W5: `npm run tauri build` pasa y regenera release exe, MSI y NSIS.
- P8-W2: UI por frames React/CSS implementada para selector, foco 15/30/45, descanso reutilizable, transiciones, completed y goodbye.
- P8-W2: `npm run build` pasa.
- P8-W2: Playwright/Chrome smoke visual en viewport `300 x 400` cubre selector, foco 15, descanso, transition 1 y goodbye; no detecta overflow de `document`, `body` ni elementos.
- P8-W2: PDFs Figma se mantienen como referencia canonica local; la UI runtime no embebe PDFs ni agrega assets remotos.
- P7-W1: PDFs Figma inventariados en `resources/figma/`; todos son de una pagina y `300 x 400`.
- P7-W1: `docs/figma-redesign-flow.md`, ADR 0005 y P8 quedan creados para implementar el redisenio.
- `npm test`: pasa para P5-W2; 11 archivos de test, 45 tests.
- `npm test`: pasa para P6-W1; 11 archivos de test, 48 tests.
- `npm run build`: pasa para P6-W1.
- `cargo check`: pasa para P6-W1 desde Build Tools con Rust en `PATH` y ScopeCppSDK en `INCLUDE`.
- Smoke Tauri dev P6-W1: `npm run tauri dev` abre `target/debug/widget-pomodoro.exe` desde Build Tools; `CloseMainWindow` retorna true, el proceso sale y no quedan procesos residuales `widget-pomodoro`.
- Historico P6-W1 antes de P9-W3: `cargo check` desde PowerShell normal fallaba antes del codigo de app por el SDK incompleto documentado (`specstrings_strict.h` faltante).
- `npm run tauri build`: pasa para P6-W1 desde Build Tools con delayed expansion, Rust en `PATH` y ScopeCppSDK en `INCLUDE`.
- `npm run tauri build`: genera `src-tauri/target/release/widget-pomodoro.exe` de 126,461,952 bytes.
- `npm run tauri build`: genera `src-tauri/target/release/bundle/msi/Widget Pomodoro_0.1.0_x64_en-US.msi` de 120,918,016 bytes.
- `npm run tauri build`: genera `src-tauri/target/release/bundle/nsis/Widget Pomodoro_0.1.0_x64-setup.exe` de 121,025,716 bytes.
- Smoke release: `widget-pomodoro.exe` abre con titulo `Widget Pomodoro`, responde y queda sin procesos residuales luego del cierre controlado.
- Smoke Tauri dev P5-W2: `npm run tauri dev` abre `target/debug/widget-pomodoro.exe` desde Build Tools y queda sin procesos residuales luego del cierre controlado.
- P5-W2 remote-content grep sin `Cargo.lock`: solo encuentra `tauri.conf.json` schema y `devUrl` localhost; no hay runtime UI remoto.
- P5-W2 capability/filesystem grep: solo `permissions: ["core:default"]`; no hay `fs:` ni home/download/desktop/document scopes.
- `npm run tauri build` descarga tooling MSI/NSIS desde fuentes Tauri/Wix verificadas por hash durante build; esto no agrega contenido remoto runtime.
- `npm test`: pasa para P5-W1; 11 archivos de test, 45 tests.
- `npm run build`: pasa para P5-W1.
- `npm test -- securityBaseline`: pasa; checks estaticos contra runtime remoto, servicios no permitidos y filesystem amplio en capabilities.
- P5-W1 remote-content grep: solo encuentra `Cargo.lock` registry sources, `tauri.conf.json` schema y `devUrl` localhost; no hay runtime UI remoto.
- P5-W1 capability/filesystem grep: solo `scopeguard` como crate en `Cargo.lock` y `permissions: ["core:default"]`; no hay `fs:` ni home/download/desktop/document scopes.
- `npm test -- sessionLog`: pasa para P4-W2; 3 archivos de test, 9 tests.
- `npm test -- close`: pasa para P4-W2; 1 archivo de test, 2 tests.
- `npm test`: pasa para P4-W2; 7 archivos de test, 33 tests.
- `npm run build`: pasa para P4-W2.
- `npm run tauri dev`: pasa para P4-W2 desde Build Tools con Rust en `PATH`; lanza `widget-pomodoro` y se cerro durante verificacion.
- P4-W2 smoke visual local: completar foco de 45 vuelve al selector e incrementa `Focus today`; shell observado `300 x 400`.
- P4-W2 capability/filesystem grep: solo `core:default`, schema path, Cargo description y `scopeguard` crate false positives; no `fs:` ni home/download/desktop/document scopes.
- `npm test -- audio`: pasa para P4-W1; 2 archivos de test, 7 tests.
- `npm test`: pasa para P4-W1; 4 archivos de test, 24 tests.
- `npm run build`: pasa para P4-W1.
- `npm run tauri dev`: pasa para P4-W1 desde Build Tools con Rust en `PATH`; lanza `widget-pomodoro` y se cerro durante verificacion.
- P4-W1 smoke visual en viewport `300 x 400`: selector -> interludio -> foco activo -> pausa -> reanudacion, sin overflow horizontal. El in-app browser automatizado bloquea `audio.play()` por user activation; la reproduccion real queda cubierta por handlers de usuario, tests del controlador y smoke Tauri.
- Inventario local de P4-W1 contiene los cinco MP3 esperados.
- `npm run build`: pasa para P3-W1.
- `npm run build`: pasa para P3-W2.
- `npm test`: pasa para P3-W2; 2 archivos de test, 17 tests.
- `npm run tauri dev`: pasa para P3-W2 desde Build Tools con Rust en `PATH`; lanza `widget-pomodoro` con ventana final y se cerro durante verificacion.
- P3-W2 smoke visual en viewport `300 x 400`: selector -> foco activo -> minimizar -> finalizar sesion -> selector -> cerrar -> salida interrumpida, sin pausa accidental ni overflow.
- `npm test`: pasa para P3-W1; 2 archivos de test, 15 tests.
- P3-W1 smoke visual en viewport `300 x 400`: selector -> transicion foco -> foco activo -> transicion descanso -> descanso activo -> selector, sin overflow de viewport y con footer visible.
- `npm test -- sessionReducer`: pasa para P2-W1; 1 archivo de test, 8 tests.
- `npm test -- session`: pasa para P2; 1 archivo de test, 8 tests.
- `npm test -- timer`: pasa para P2-W2; 1 archivo de test, 7 tests.
- Historico P1 antes de P9-W3: `rustup`, `rustc` y `cargo` desde PowerShell fallaban si `C:\Users\cinth\.cargo\bin` no se agregaba a `PATH`; pasaban con PATH explicito.
- Historico P1 antes de P9-W3: `npm run tauri dev` desde PowerShell normal fallaba por entorno MSVC/SDK incompleto.
- `npm run tauri dev` desde Build Tools con el entorno documentado: pasa para P1-W2; abre `target\debug\widget-pomodoro.exe`; la ventana base fue detectada como proceso `widget-pomodoro` y cerrada durante smoke verification.
- Remote-content grep: solo encuentra `tauri.conf.json` schema, `devUrl` localhost y metadata de `Cargo.lock`; no hay runtime UI remoto.
- Capability grep: solo `src-tauri/capabilities/default.json` con `permissions: ["core:default"]`; `scopeguard` es nombre de crate en `Cargo.lock`, no scope Tauri.

## Risks

| Risk | Mitigation |
|---|---|
| Visual Studio/Windows SDK vuelve a quedar inconsistente | Reinstalar o reparar Visual Studio Community 2026 con Desktop development with C++; usar Developer PowerShell como fallback |
| `cl`, `link` o `signtool` no aparecen en una terminal generica | Abrir Developer PowerShell/Developer Command Prompt; Tauri build ya fue validado via deteccion de Visual Studio |
| Docs restaurados no coinciden con estado real | Este readiness marca estado actual y gaps pendientes |
| Audio resources se vuelven a mover o borrar | Mantener `resources/pomodoro-session-audios/` como ruta canonica y verificar inventario en P4 |
| Semantica Figma confirmada se implementa distinto al MVP | Codificar en P8-W1 con tests de reducer/state machine |
| CSP se relaja accidentalmente | Mantener test estatico P9-W1 y grep security-first |
| Code signing se mezcla con el repo | Mantener certificados, private keys y passwords fuera de Git; configurar firma solo en entorno seguro |
| Build MSI/NSIS descarga tooling durante build | Mantener registro de fuentes verificadas por hash; cachear tooling si se requiere build offline |
| Permisos Tauri se amplian por comodidad | Revisar capabilities/permissions/scopes en cada wave |
| Runtime remoto entra por facilidad | Checks `rg` en P3/P4/P5 |

## Recommended Next Step

1. Adquirir certificado/proveedor de firma y ejecutar la build firmada antes de distribucion externa formal.
