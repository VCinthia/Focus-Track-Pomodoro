# ADR 0001: Tauri + React + TypeScript + npm

Date: 2026-06-01
Status: Proposed Restored

## Context

Widget Pomodoro debe ser una aplicacion local de escritorio, pequena y visual. El stack objetivo definido por la usuaria es Tauri + React + TypeScript.

El proyecto actual ya contiene scaffold con:

- `package.json`
- `src/`
- `src-tauri/`
- `@tauri-apps/cli`
- React 19
- TypeScript
- Vite

La decision de Tauri queda condicionada por `docs/security-baseline.md`: capabilities minimas, permissions explicitas, scopes restringidos, sin contenido remoto y sin acceso amplio al filesystem.

## Decision

La implementacion usara:

- Tauri 2 para desktop shell.
- React para UI.
- TypeScript para contratos y dominio.
- Vite para frontend tooling.
- `npm` como package manager.
- Scaffold en la raiz del proyecto.
- Tracking local en Markdown.

## Alternatives Considered

1. Web app pura - rechazada porque se necesitan ventana desktop, minimizado y empaquetado local.
2. Electron - rechazado por mayor superficie y peso para un widget local.
3. .NET/WinUI/WPF - rechazado porque el stack solicitado es Tauri + React + TypeScript.
4. pnpm/yarn/bun - rechazados para MVP porque `npm` ya esta disponible y reduce decisiones tempranas.

## Consequences

### Positive

- App desktop compacta con UI web moderna.
- Menor superficie que Electron.
- Integracion con APIs de ventana de escritorio.
- Tooling JS conocido para UI.

### Negative

- Requiere Rust y toolchain Tauri funcional.
- Capabilities/permissions/scopes deben revisarse con rigor.
- Debe evitarse convertir Tauri en puente nativo amplio.

## Security Constraints

- No cargar contenido remoto.
- No remote capabilities.
- No updater automatico.
- No filesystem amplio.
- No comandos nativos custom salvo ADR posterior.
- Cada dependencia adicional debe justificarse.

## Verification Impact

P1/P5 deben verificar:

```powershell
npm run build
npm run tauri dev
rg -n "https://|http://|youtube|iframe|cdn|script src|telemetry|updater" src src-tauri package.json
rg -n "capabilities|permissions|scope|fs:" src-tauri
```
