# Phase Plan P4 - Audio Local Y Persistencia

Date: 2026-06-01
Status: P4-W1 Done - P4-W2 Pending
Phase: `P4`
Source master plan: `docs/plans/pomodoro-master-plan.md`

## 1. Goal

Agregar reproduccion de audio local y registro persistente de sesiones, sin contenido remoto y con filesystem limitado a recursos/app-owned data.

## 2. Scope

### Included

- Verificar audios en `resources/pomodoro-session-audios/`.
- Foco: `15 minutes session.mp3`, `30 minutes session.mp3`, `45 minutes session.mp3`.
- Descanso: `5 minutes rest session.mp3`, duracion `00:05:50.87`.
- Interludio/transicion: `interlude session.mp3`.
- Control play/stop conectado a timer y audio.
- Persistencia local de sesiones.
- Registro de completadas, interrumpidas y descansos salteados.
- Contador diario derivado.
- Revision filesystem/store contra security baseline.

### Excluded

- Playlists complejas.
- Volumen avanzado.
- Historial visual avanzado.
- Base de datos local.
- YouTube, CDNs, streaming remoto o enlaces externos.
- Acceso a home, downloads, desktop, documents o filesystem completo.

## 3. Dependencies And Gates

- Depends on: P3 cerrado.
- Gate to open: UI y controles integrados.
- Gate to close: audio y store pasan pruebas y smoke manual.

## 4. Checklist

- [x] R4.1 Verificar/incorporar audios locales
  Files:
  - `resources/pomodoro-session-audios/`
  - `src/assets/audio/`
  Acceptance:
  - Inventario contiene los cinco archivos esperados.
  - `5 minutes rest session.mp3` esta mapeado a descanso.
  - `interlude session.mp3` esta mapeado a interludio/transicion.
  - No hay audio remoto.
  Result:
  - Los cinco audios canonicos permanecen en `resources/pomodoro-session-audios/`.
  - `vite.config.ts` publica `resources/` como assets locales, evitando duplicacion de MP3s y permisos filesystem.
  - Foco, descanso e interludio tienen `sourceUrl` local bajo `/pomodoro-session-audios/...`.
  Verification:
  - `Get-ChildItem -LiteralPath resources\pomodoro-session-audios -File`
  - `rg -n "youtube|https://|http://|iframe|cdn|stream" src src-tauri`

- [x] R4.2 Implementar controlador de audio
  Files:
  - `src/domain/audio/`
  - `src/features/player/`
  Acceptance:
  - Play inicia/reanuda timer y audio.
  - Stop pausa timer y audio.
  - Cambiar a descanso cambia pista.
  - Completado se alinea con duracion real del audio.
  Result:
  - `src/domain/audio/` contiene controlador testeable y resolucion de metadata de duracion.
  - `src/features/player/` conecta audio con el flujo de sesion y acciones de usuario.
  - Pausa, reanudacion, cancelacion y cierre sincronizan timer y audio.
  - El timer de foco usa metadata real cuando el browser la expone y conserva fallback verificado si no esta disponible.
  Verification:
  - `npm test -- audio`

- [ ] R4.3 Implementar registro local
  Files:
  - `src/domain/sessionLog/`
  - `src/infrastructure/store/`
  - `src-tauri/`
  Acceptance:
  - Completadas, interrumpidas y descansos salteados se guardan.
  - Registro conserva etiqueta nominal y duracion real.
  - Contador diario deriva del store.
  - Permissions/scopes limitados a dato local.
  Verification:
  - `npm test -- sessionLog`
  - `rg -n "fs:|scope|permissions|capabilities" src-tauri`

- [ ] R4.4 Manejar cierre con sesion activa
  Files:
  - `src/features/windowControls/`
  - `src/domain/sessionLog/`
  Acceptance:
  - Cerrar con foco o descanso activo registra interrupcion.
  - No modal pesado.
  Verification:
  - `npm test -- close`
  - `npm run tauri dev`

## 5. Exit Criteria

- Audios locales verificados.
- Audio local reproduce foco y descanso.
- Timer usa duracion real de audio.
- Registro local persiste resultados.
- Contador diario deriva del registro.
- Sin audio remoto ni filesystem amplio.

## 6. Wave Split

- `docs/plans/waves/pomodoro-p4-w1-local-audio-wave.md`
- `docs/plans/waves/pomodoro-p4-w2-session-log-wave.md`
