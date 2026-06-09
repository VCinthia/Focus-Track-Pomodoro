# ADR 0006: Distribution Hardening Boundary

Date: 2026-06-09
Status: Accepted, Implemented For CSP
Builds on: ADR 0001, ADR 0004

## Context

Widget Pomodoro is now a local-first Tauri desktop app with app-owned titlebar, local audio and local Figma-derived assets. P8 closed the user-facing runtime. Before formal external distribution, the app needs a stricter packaged Content Security Policy and a clear code-signing boundary.

The current runtime intentionally has no backend, telemetry, updater, remote media, remote scripts, remote styles or broad filesystem permissions.

## Decision

Packaged Tauri builds must use a production CSP that allows only:

- app-bundled UI through `'self'`;
- Tauri IPC through `ipc:` and `http://ipc.localhost`;
- local Tauri asset protocol sources for images and audio if Tauri injects or serves bundled assets through that route;
- no object/embed/frame content.

Development may use a separate `devCsp` for the Vite dev server on `localhost:1420`, including local WebSocket HMR and inline dev styles.

Code signing is not implemented in the repository. Formal distribution requires an external Windows code-signing certificate and a signing pipeline that keeps private keys and passwords outside Git.

## Non-Goals

- Commit certificates, private keys, passwords, thumbprints, PFX files or signing secrets.
- Enable updater, remote endpoints, telemetry or crash reporting.
- Add filesystem, shell, dialog, network or updater permissions.
- Replace the current Build Tools release command.

## Consequences

### Positive

- Packaged builds no longer ship with `security.csp = null`.
- Remote runtime content remains blocked by policy and tests.
- Code-signing work is scoped as a distribution pipeline concern instead of an app-runtime feature.

### Negative

- Development needs a separate CSP because Vite HMR uses localhost and WebSocket connections.
- The release remains unsigned until a certificate and secure signing workflow exist.

## Verification Impact

Verify:

- `npm test` includes a static guard that packaged CSP is not null and does not allow inline or eval script execution.
- URL grep only reports documented local protocols, Tauri schema and dev localhost.
- `npm run tauri build` still generates release exe, MSI and NSIS.
- Release smoke opens the packaged app after CSP hardening.
