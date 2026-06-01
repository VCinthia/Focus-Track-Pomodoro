# Wave P4-W1 - Local Audio

Date: 2026-06-01
Status: Draft Restored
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

Verificar/incorporar pistas locales y sincronizar audio con play/stop, foco y descanso.

## File Scope

- `resources/pomodoro-session-audios/`
- `src/assets/audio/`
- `src/domain/audio/`
- `src/features/player/`
- `src/features/session/`

## Checklist

- [ ] W1.1 Verificar archivos locales de foco y descanso en la ruta canonica.
- [ ] W1.2 Implementar controlador de audio testeable.
- [ ] W1.3 Conectar play/stop a timer y audio.
- [ ] W1.4 Cambiar pista al entrar en descanso.
- [ ] W1.5 Confirmar origen de audios.
- [ ] W1.6 Mapear 15/30/45 a foco.
- [ ] W1.7 Mapear `5 minutes rest session.mp3` a descanso con duracion `00:05:50.87`.
- [ ] W1.8 Mapear `interlude session.mp3` como interludio/transicion.
- [ ] W1.9 Exponer duracion real al timer.

## Acceptance Criteria

- Cada foco reproduce archivo local correspondiente.
- Descanso reproduce `5 minutes rest session.mp3`.
- `interlude session.mp3` se reserva para transicion.
- Timer usa duracion real del audio.
- Stop pausa audio y timer.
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

## Parent Plan Sync

- [ ] Actualizar `R4.1` y `R4.2`.
- [ ] Mantener phase plan alineado.
- [ ] Registrar final status.
