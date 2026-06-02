# Engineering Readiness - Widget Pomodoro

Date: 2026-06-01
Status: P5-W1 Done - P5-W2 Pending

## Verdict

La implementacion ya inicio con scaffold Tauri + React + TypeScript + npm. Las waves `P1-W1`, `P1-W2`, `P2-W1`, `P2-W2`, `P3-W1`, `P3-W2`, `P4-W1`, `P4-W2` y `P5-W1` estan cerradas con evidencia. `npm run build` pasa, los tests pasan, el scaffold respeta el baseline inicial y `npm run tauri dev` abre la ventana final usando el entorno Build Tools documentado abajo.

Decision de entorno para desarrollo Tauri local:

- El Developer Command Prompt de Build Tools queda aceptado como entorno local requerido hasta reparar la instalacion normal.
- `C:\Users\cinth\.cargo\bin` debe agregarse a `PATH` o inyectarse explicitamente antes de ejecutar comandos Rust/Tauri.
- Reparar Visual Studio Community / Windows SDK para PowerShell normal queda como cleanup opcional, no como blocker para P4.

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

## Current Scaffold Evidence

`package.json`:

- App: `widget-pomodoro`
- Scripts: `dev`, `build`, `preview`, `test`, `tauri`
- Dependencies: `react`, `react-dom`
- Dependency added by P3-W2: `@tauri-apps/api`, official Tauri frontend API used for window minimize, close, and close-request handling.
- Dev dependencies: `@tauri-apps/cli`, `@vitejs/plugin-react`, `typescript`, `vite`, `vitest`, React types.
- `vitest` is dev-only and was added for P2-W1 reducer unit tests because the scaffold did not include a test runner.

`src-tauri/tauri.conf.json` observado:

- `productName`: `Widget Pomodoro`
- `identifier`: `com.cinthiarv.widgetpomodoro`
- `devUrl`: `http://localhost:1420`
- `frontendDist`: `../dist`
- Ventana `main` esta en `300 x 400`, no redimensionable y no maximizizable.
- `security.csp` esta en `null`; queda revisado como gap de scaffold y debe endurecerse antes de cerrar hardening/release.

`src-tauri/capabilities/default.json` observado:

- Ventana: `main`
- Permissions: `core:default`

`src/App.tsx` observado:

- Layout React/CSS compacto de P3-W1 para seleccionar foco, transicionar, pausar, reanudar, completar, cancelar y saltear descanso.
- Contador visible `Focus today: N` derivado del registro local persistido.
- Footer visible `CinthiaRV - 2026`.
- Controles de P3-W2 para minimizar, finalizar sesion y cerrar app.

`src/domain/timer/` observado:

- Timer derivado desde timestamps y `sessionDuration`.
- Formato `MM:SS` y `-MM:SS`.
- Pausa/reanudacion con progreso acumulado.

`src/domain/audio/` observado:

- Controlador de audio local testeable para cargar, reproducir, pausar y detener un unico elemento `Audio`.
- Resolucion de duracion desde metadata real del audio con fallback verificado.

`src/features/player/` observado:

- Hook de integracion de audio con el flujo de sesion.
- Play, pausa, stop y cambios de pista conectados desde handlers de usuario y estado de sesion.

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

Mapeo P4-W1:

- `15`, `30` y `45` usan sus audios de foco correspondientes.
- Descanso usa `5 minutes rest session.mp3`.
- Transicion usa `interlude session.mp3`.
- Foco usa metadata real del audio cuando el runtime la expone; si no, mantiene fallback verificado.

## Tooling Status

Validado con evidencia fresca:

| Tool | Estado | Version / evidencia |
|---|---|---|
| Node.js | Disponible | `v24.14.0` |
| npm | Disponible | `11.13.0` |
| npx | Disponible | `11.13.0` |
| Git | Disponible | `git version 2.54.0.windows.1` |
| rustup | Instalado; requiere PATH explicito en esta sesion PowerShell | `rustup 1.29.0 (28d1352db 2026-03-05)` con `$env:PATH="$env:USERPROFILE\.cargo\bin;$env:PATH"` |
| rustc | Instalado; requiere PATH explicito en esta sesion PowerShell | `rustc 1.96.0 (ac68faa20 2026-05-25)` con `$env:PATH="$env:USERPROFILE\.cargo\bin;$env:PATH"` |
| cargo | Instalado; requiere PATH explicito en esta sesion PowerShell | `cargo 1.96.0 (30a34c682 2026-05-25)` con `$env:PATH="$env:USERPROFILE\.cargo\bin;$env:PATH"` |
| WebView2 Runtime | Disponible | `148.0.3967.96` |
| Visual Studio Build Tools VC tools | Disponible | `C:\Program Files (x86)\Microsoft Visual Studio\18\BuildTools` |

Pendiente de reparar para PowerShell normal:

- `C:\Users\cinth\.cargo\bin` existe, pero no esta en el `PATH` de la sesion PowerShell actual; `rustup`, `rustc` y `cargo` fallan sin agregar esa carpeta explicitamente.
- `C:\Program Files\Microsoft Visual Studio\18\Community\VC\Tools\MSVC\14.51.36231\lib\x64\msvcrt.lib` no existe.
- `C:\Program Files (x86)\Windows Kits\10\Include\10.0.26100.0\shared\specstrings_strict.h` no existe.
- `npm run tauri dev` desde PowerShell normal falla compilando `vswhom-sys` con `windows.h(171): fatal error C1083: Cannot open include file: 'excpt.h'`.

El mismo `npm run tauri dev` abre la app cuando se ejecuta desde Build Tools con el include de ScopeCppSDK:

```bat
call "C:\Program Files (x86)\Microsoft Visual Studio\18\BuildTools\Common7\Tools\VsDevCmd.bat" -arch=x64 -host_arch=x64
set "PATH=%USERPROFILE%\.cargo\bin;%PATH%"
set "SCOPE=C:\Program Files\Microsoft Visual Studio\18\Community\SDK\ScopeCppSDK\vc15\SDK"
set "INCLUDE=%SCOPE%\include\shared;%SCOPE%\include\um;%SCOPE%\include\ucrt;%INCLUDE%"
npm run tauri dev
```

## Gates Before P5-W2

No quedan gates bloqueantes para iniciar P5-W2.

Condiciones y gaps que siguen vigentes:

1. Para comandos Rust/Tauri, usar el entorno Build Tools documentado o inyectar sus variables equivalentes.
2. Normalizar `C:\Users\cinth\.cargo\bin` en `PATH` del entorno elegido o inyectarlo explicitamente en los comandos Tauri.
3. Mantener `security.csp = null` documentado como gap temporal de scaffold; definir CSP antes de hardening/release.
4. Mantener las capabilities en minimo privilegio durante hardening y release.

## Current Validation Commands

```powershell
npm run build
npm run tauri dev
rg -n "https://|http://|youtube|iframe|cdn|script src|telemetry|updater" src src-tauri package.json
rg -n "capabilities|permissions|scope|fs:" src-tauri
Get-ChildItem -LiteralPath resources\pomodoro-session-audios -File
```

## Current Validation Results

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
- `rustup`, `rustc` y `cargo` desde PowerShell actual: fallan si `C:\Users\cinth\.cargo\bin` no se agrega a `PATH`; pasan con PATH explicito.
- `npm run tauri dev` desde PowerShell normal: falla por entorno MSVC/SDK incompleto.
- `npm run tauri dev` desde Build Tools con el entorno documentado: pasa para P1-W2; abre `target\debug\widget-pomodoro.exe`; la ventana base fue detectada como proceso `widget-pomodoro` y cerrada durante smoke verification.
- Remote-content grep: solo encuentra `tauri.conf.json` schema, `devUrl` localhost y metadata de `Cargo.lock`; no hay runtime UI remoto.
- Capability grep: solo `src-tauri/capabilities/default.json` con `permissions: ["core:default"]`; `scopeguard` es nombre de crate en `Cargo.lock`, no scope Tauri.

## Risks

| Risk | Mitigation |
|---|---|
| Rust instalado pero fuera del PATH en sesiones PowerShell nuevas | Agregar `C:\Users\cinth\.cargo\bin` al PATH del entorno elegido o prefijarlo en comandos Tauri |
| PowerShell normal no compila Tauri por MSVC/SDK incompleto | Reparar VS/SDK o usar Build Tools Developer Prompt documentado |
| Docs restaurados no coinciden con estado real | Este readiness marca estado actual y gaps pendientes |
| Audio resources se vuelven a mover o borrar | Mantener `resources/pomodoro-session-audios/` como ruta canonica y verificar inventario en P4 |
| CSP null queda en MVP | Hardening obligatorio antes de P5 |
| Permisos Tauri se amplian por comodidad | Revisar capabilities/permissions/scopes en cada wave |
| Runtime remoto entra por facilidad | Checks `rg` en P3/P4/P5 |

## Recommended Next Step

1. Iniciar P5-W2 para ejecutar smoke Tauri final y build release.
2. Ejecutar comandos Tauri desde Build Tools con Rust en `PATH`.
3. Mantener los checks de runtime remoto y capabilities en P5-W2.
