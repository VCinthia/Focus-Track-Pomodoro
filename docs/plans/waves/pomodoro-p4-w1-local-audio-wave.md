# Wave P4-W1 - Local Audio

Date: 2026-06-01
Status: Done
Wave ID: `P4-W1`
Source Phase: `P4`
Source Phase Plan: `docs/plans/pomodoro-p4-audio-persistence-plan.md`
Suggested Branch: `pomodoro/p4-w1-local-audio`
Suggested PR Title: `[P4-W1] Add local audio playback`

## Related Issues

- Epic: `N/A`
- Phase: `N/A`
- Execution: `N/A`

## Goal

Verificar/incorporar pistas locales y sincronizar audio con play/pause, foco y descanso.

## File Scope

- `resources/pomodoro-session-audios/`
- `src/assets/audio/`
- `src/domain/audio/`
- `src/features/player/`
- `src/features/session/`

## Checklist

- [x] W1.1 Verificar archivos locales de foco y descanso en la ruta canonica.
- [x] W1.2 Implementar controlador de audio testeable.
- [x] W1.3 Conectar play/pause a timer y audio.
- [x] W1.4 Cambiar pista al entrar en descanso.
- [x] W1.5 Confirmar origen de audios.
- [x] W1.6 Mapear 15/30/45 a foco.
- [x] W1.7 Mapear `5 minutes rest session.mp3` a descanso con duracion `00:05:50.87`.
- [x] W1.8 Mapear `interlude session.mp3` como interludio/transicion.
- [x] W1.9 Exponer duracion real al timer.

## Implementation Notes

- Los cinco MP3 canonicos permanecen en `resources/pomodoro-session-audios/`.
- Vite sirve `resources/` como `publicDir`, por lo que los audios quedan disponibles localmente bajo `/pomodoro-session-audios/...` sin duplicar archivos grandes en `src/assets/audio/`.
- `LocalAudioController` centraliza carga, play, pausa y stop contra un unico elemento `Audio` testeable.
- `useSessionAudio` sincroniza cambios de estado y expone acciones para que los handlers de usuario inicien reproduccion desde eventos de click.
- `createSessionFlowFocusPlan` resuelve metadata real del audio de foco y conserva fallback verificado si la metadata no esta disponible.

## Acceptance Criteria

- Cada foco reproduce archivo local correspondiente.
- Descanso reproduce `5 minutes rest session.mp3`.
- `interlude session.mp3` se reserva para transicion.
- Timer usa duracion real del audio.
- Pause pausa audio y timer.
- Play reanuda audio y timer.
- No se usa YouTube, CDN, iframe, stream remoto o enlace externo.

## Verification

```powershell
npm test -- audio
npm run build
npm run tauri dev
Get-ChildItem -LiteralPath resources\pomodoro-session-audios -File
rg -n "youtube|https://|http://|iframe|cdn|stream" src src-tauri
rg -n "capabilities|permissions|scope|fs:" src-tauri
```

Results:

- `npm test -- audio`: pasa; 2 archivos, 7 tests.
- `npm test`: pasa; 4 archivos, 24 tests.
- `npm run build`: pasa.
- `npm run tauri dev`: lanza `widget-pomodoro` desde Build Tools y se cierra durante la verificacion.
- Inventario local contiene los cinco MP3 esperados.
- Smoke browser `300 x 400`: selector -> interludio -> foco activo -> pausa -> reanudacion, sin overflow horizontal.
- Browser automation no concede user activation valida para audio; la reproduccion real queda cubierta por handlers de usuario, tests del controlador y smoke Tauri.
- Remote-content grep solo encuentra schema/devUrl localhost y metadata de lockfiles; no hay audio remoto en `src`.
- Capability grep mantiene `src-tauri/capabilities/default.json` con `core:default`; no se agrego filesystem scope.

## Parent Plan Sync

- [x] Actualizar `R4.1` y `R4.2`.
- [x] Mantener phase plan alineado.
- [x] Registrar final status.
