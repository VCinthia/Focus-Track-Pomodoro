# Security Baseline - Widget Pomodoro

Date: 2026-06-01
Status: Verified For Current MVP Core

Source docs:

- `docs/DOCUMENTACION_APP.md`
- `docs/prd/prd.md`
- `docs/adr/0001-tauri-react-typescript-npm.md`

Official references:

- Tauri Security: https://v2.tauri.app/security/
- Tauri Capabilities: https://v2.tauri.app/security/capabilities/
- Tauri Plugin Permissions: https://v2.tauri.app/learn/security/using-plugin-permissions/
- Tauri Command Scopes: https://v2.tauri.app/security/scope/
- Tauri File System Plugin: https://v2.tauri.app/plugin/file-system/
- Tauri Updater Signing: https://v2.tauri.app/plugin/updater/#signing-updates
- Tauri Windows Code Signing: https://v2.tauri.app/distribute/sign/windows/

## 1. Purpose

Este baseline define la postura minima de seguridad para Widget Pomodoro. Es documentacion tecnica separada del documento de producto.

El MVP es una app local de escritorio. Su superficie debe ser pequena: UI empaquetada, assets locales, Tauri capabilities explicitas, permissions explicitas, scopes restringidos, sin filesystem amplio, sin telemetria y sin backend remoto.

## 2. Runtime Content Policy

Prohibido en runtime:

- YouTube u otros proveedores externos de audio/video.
- CDNs para JS, CSS, fuentes, imagenes o audio.
- Scripts remotos.
- Stylesheets remotos.
- Imagenes o audios remotos.
- Iframes.
- Llamadas a APIs remotas.
- Backend remoto.
- Telemetria, analytics o beacons.

Permitido:

- Codigo UI empaquetado con la app.
- Audios empaquetados con la app o copiados a directorio local propio.
- Imagenes versionadas, exportadas del diseno original o incorporadas desde fuente oficial/documentada.
- Registro local de sesiones.

## 3. Tauri Security Model

Todo uso de Tauri sigue minimo privilegio:

- Capabilities por ventana.
- MVP empieza con ventana `main`.
- Permissions explicitas y limitadas al comportamiento usado.
- Scopes restringidos a recursos empaquetados o app-owned data.
- Sin remote capability configuration.
- Sin comandos nativos custom salvo que una funcionalidad no pueda resolverse con APIs integradas mas seguras.
- Cualquier comando nativo futuro valida input, aplica scope propio y tiene pruebas.

Default:

- Partir de capability generada por Tauri y remover permissions no usadas.
- Mantener capability files en `src-tauri/capabilities/`.
- Referenciar solo identifiers esperados desde `tauri.conf.json`.
- No usar wildcard windows.
- No habilitar `shell/open`, `dialog`, `global-shortcut`, `clipboard`, `network` o `updater` salvo ADR posterior aprobado.

## 4. Filesystem Baseline

Necesidades permitidas:

- Leer recursos empaquetados de audio e imagen.
- Leer/escribir registro local de sesiones en datos propios de la app.

Prohibido:

- Acceso a `$HOME`.
- Acceso a downloads, desktop, documents, pictures o rutas arbitrarias.
- Acceso recursivo a directorios amplios.
- Permissions de filesystem completo.
- Comandos genericos read/write/open sin restriccion.

Implementacion preferida:

- Bundled resources para audios e imagenes.
- Store/filesystem Tauri con permissions y scopes exactos solo si es necesario.
- Deny scopes cuando una ruta sensible pueda solaparse.

## 5. Dependencies And Official Sources

No agregar dependencias por comodidad. Cada dependencia agregada debe documentar:

- Para que se usa.
- Por que es necesaria.
- Alternativa simple descartada.
- Efecto en superficie de seguridad.
- Fuente oficial usada.

Fuentes oficiales:

- Tauri: `tauri.app` y `github.com/tauri-apps`
- Rust: `rust-lang.org`, `rustup.rs`, `crates.io`
- Node: `nodejs.org`
- JS packages: npm registry oficial, validando nombre, maintainer, actividad y necesidad.

## 6. Privacy

- Sin secretos, tokens, API keys ni credenciales.
- Sin autenticacion.
- Sin telemetria.
- Sin envio de datos fuera de la maquina.
- Sin crash reporting en MVP.
- Sin llamadas de red ocultas.

## 7. Updates And Distribution

Updater automatico fuera del MVP.

Si se considera mas adelante:

- Requiere ADR separado.
- Requiere updates firmados.
- La private signing key nunca se commitea.
- Endpoints y permissions de update se revisan como nueva superficie.

Firma de ejecutable:

- Builds locales pueden permanecer sin firma.
- Distribucion fuera del entorno local requiere revisar code signing.

## 8. Acceptance Gate

El MVP no puede considerarse listo salvo que:

- No cargue contenido remoto en runtime.
- No existan CDNs, YouTube, iframes, scripts remotos o assets externos.
- Capabilities sean minimas y revisadas.
- Permissions sean explicitas y justificadas.
- Scopes esten restringidos.
- Filesystem excluya home, downloads, desktop, documents y acceso completo.
- Updater plugin no este habilitado.
- No existan telemetria, secretos, tokens, credenciales ni autenticacion.
- Toda dependencia fuera del template tenga justificacion.

## 9. MVP Verification

Completed: 2026-06-02

- `npm test` pasa con 11 archivos de test y 48 tests.
- Security baseline test suite pasa contra `src/`, `src-tauri/`, `package.json` e `index.html`.
- Remote-content grep sin `Cargo.lock` solo reporta `tauri.conf.json` schema y `devUrl` localhost.
- Grep completo reporta registry sources en `Cargo.lock`; no hay runtime UI remoto.
- Capability/filesystem grep reporta solo `permissions: ["core:default"]`; no hay `fs:` ni home/download/desktop/document scopes.
- Updater automatico no esta configurado.
- `npm run tauri build` genera `widget-pomodoro.exe`, MSI y NSIS; las descargas de tooling MSI/NSIS ocurren durante build desde fuentes verificadas por hash y no agregan contenido remoto al runtime.
- P6 agrega solo el comando nativo custom `exit_app`, sin input, para cerrar el proceso desde el control de cierre; no agrega filesystem, shell, red, scopes ni permisos nuevos. P8-W7 mueve ese cierre a la `x` propia de la barra `✨ Focus Track` y agrega solo permisos core granulares de ventana para minimizar y drag.
- `security.csp = null` queda aceptado para MVP local y debe endurecerse antes de distribucion externa.
- Code signing queda fuera del MVP local y debe revisarse antes de distribucion externa.
