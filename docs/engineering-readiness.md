# Engineering Readiness - Widget Pomodoro

Date: 2026-06-01
Status: P3 In Progress - P3-W1 Done

## Verdict

La implementacion ya inicio con scaffold Tauri + React + TypeScript + npm. Las waves `P1-W1`, `P1-W2`, `P2-W1`, `P2-W2` y `P3-W1` estan cerradas con evidencia. `npm run build` pasa, el scaffold respeta el baseline inicial y `npm run tauri dev` abre la ventana base usando el entorno Build Tools documentado abajo.

Decision de entorno para desarrollo Tauri local:

- El Developer Command Prompt de Build Tools queda aceptado como entorno local requerido hasta reparar la instalacion normal.
- `C:\Users\cinth\.cargo\bin` debe agregarse a `PATH` o inyectarse explicitamente antes de ejecutar comandos Rust/Tauri.
- Reparar Visual Studio Community / Windows SDK para PowerShell normal queda como cleanup opcional, no como blocker para P3.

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
- Dev dependencies: `@tauri-apps/cli`, `@vitejs/plugin-react`, `typescript`, `vite`, `vitest`, React types.
- `vitest` is dev-only and was added for P2-W1 reducer unit tests because the scaffold did not include a test runner.

`src-tauri/tauri.conf.json` observado:

- `productName`: `Widget Pomodoro`
- `identifier`: `com.cinthiarv.widgetpomodoro`
- `devUrl`: `http://localhost:1420`
- `frontendDist`: `../dist`
- Ventana `main` existe pero esta en `800 x 600`, no en el objetivo final `300 x 400`.
- `security.csp` esta en `null`; queda revisado como gap de scaffold y debe endurecerse antes de cerrar hardening/release.

`src-tauri/capabilities/default.json` observado:

- Ventana: `main`
- Permissions: `core:default`

`src/App.tsx` observado:

- Layout React/CSS compacto de P3-W1 para seleccionar foco, transicionar, pausar, reanudar, completar, cancelar y saltear descanso.
- Footer visible `CinthiaRV - 2026`.

`src/domain/timer/` observado:

- Timer derivado desde timestamps y `sessionDuration`.
- Formato `MM:SS` y `-MM:SS`.
- Pausa/reanudacion con progreso acumulado.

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

El mismo `npm run tauri dev` abre la ventana base cuando se ejecuta desde Build Tools con el include de ScopeCppSDK:

```bat
call "C:\Program Files (x86)\Microsoft Visual Studio\18\BuildTools\Common7\Tools\VsDevCmd.bat" -arch=x64 -host_arch=x64
set "PATH=%USERPROFILE%\.cargo\bin;%PATH%"
set "SCOPE=C:\Program Files\Microsoft Visual Studio\18\Community\SDK\ScopeCppSDK\vc15\SDK"
set "INCLUDE=%SCOPE%\include\shared;%SCOPE%\include\um;%SCOPE%\include\ucrt;%INCLUDE%"
npm run tauri dev
```

## Gates Before P3-W2

No quedan gates bloqueantes para iniciar P3-W2.

Condiciones y gaps que siguen vigentes:

1. Para comandos Rust/Tauri, usar el entorno Build Tools documentado o inyectar sus variables equivalentes.
2. Normalizar `C:\Users\cinth\.cargo\bin` en `PATH` del entorno elegido o inyectarlo explicitamente en los comandos Tauri.
3. Mantener `security.csp = null` documentado como gap temporal de scaffold; definir CSP antes de hardening/release.
4. Ajustar ventana final a `300 x 400`, no redimensionable, en P3.

## Current Validation Commands

```powershell
npm run build
npm run tauri dev
rg -n "https://|http://|youtube|iframe|cdn|script src|telemetry|updater" src src-tauri package.json
rg -n "capabilities|permissions|scope|fs:" src-tauri
Get-ChildItem -LiteralPath resources\pomodoro-session-audios -File
```

## Current Validation Results

- `npm run build`: pasa para P3-W1.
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
| Ventana scaffold 800x600 contradice widget final | P3 debe fijar 300x400 y no redimensionable |
| Permisos Tauri se amplian por comodidad | Revisar capabilities/permissions/scopes en cada wave |
| Runtime remoto entra por facilidad | Checks `rg` en P3/P4/P5 |

## Recommended Next Step

1. Iniciar P3-W2 para configurar ventana fija y controles sin ampliar permisos fuera de lo necesario.
2. Ejecutar comandos Tauri desde Build Tools con Rust en `PATH`.
3. Mantener los checks de runtime remoto y capabilities en cada wave.
