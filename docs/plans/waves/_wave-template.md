# Wave Template - Widget Pomodoro

Date: `<YYYY-MM-DD>`
Status: Draft
Wave ID: `<P?-W?>`
Source Phase: `<P?>`
Source Phase Plan: `<docs/plans/<phase-plan>.md>`
Suggested Branch: `pomodoro/<p-w-slug>`
Suggested PR Title: `[<P-W>] <title>`

## Related Issues

- Epic: `N/A`
- Phase: `N/A`
- Execution: `N/A`

## Goal

`<Una frase concreta de objetivo.>`

## File Scope

- `<paths futuros>`

## Checklist

- [ ] W?.1 `<accion>`
- [ ] W?.2 `<accion>`

## Acceptance Criteria

- Comportamiento observable y testeable.
- Si toca Tauri, capabilities, permissions y scopes son minimos, explicitos y documentados.
- No se introduce contenido remoto en runtime, updater, telemetria ni filesystem amplio.

## Verification

```powershell
npm run build
npm test
rg -n "https://|http://|youtube|iframe|cdn|script src|telemetry|updater" <scope>
rg -n "capabilities|permissions|scope|fs:" <tauri-scope>
```

## Parent Plan Sync

- [ ] Actualizar phase plan con evidencia.
- [ ] Mantener docs alineados.
- [ ] Registrar final status como `DONE` o `BLOCKED`.
