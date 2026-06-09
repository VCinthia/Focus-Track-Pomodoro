# Wave P9-W2 - Code Signing Definition

Date: 2026-06-09
Status: Verified
Wave ID: `P9-W2`
Source Phase: `P9`
Source Phase Plan: `docs/plans/pomodoro-p9-distribution-hardening-plan.md`
Base Branch: `main`
Branch: `codex/p9-w2-code-signing-definition`

## Goal

Define the real Windows code-signing path for formal distribution without committing certificate material or enabling a fake signing setup.

## Scope

- Document the certificate requirement, secret boundary and Tauri signing configuration path.
- Document SignTool verification commands for exe, MSI and NSIS.
- Add `.gitignore` guardrails for local signing material and machine-specific Tauri signing overrides.
- Sync P9, master plan, readiness and security docs.

## Out Of Scope

- Acquiring a certificate.
- Importing a certificate into the local certificate store.
- Signing the current artifacts.
- Adding CI/CD.
- Enabling updater or store distribution.

## Checklist

- [x] W9.2.1 Create P9-W2 branch and wave plan.
- [x] W9.2.2 Define certificate and signing-provider requirements.
- [x] W9.2.3 Define Tauri `bundle.windows` signing config path.
- [x] W9.2.4 Define SignTool verification commands.
- [x] W9.2.5 Add git ignore rules for signing material.
- [x] W9.2.6 Sync parent docs and verify.

## Acceptance Criteria

- The project has a concrete Windows code-signing decision.
- The signing config path is clear and does not require secrets in Git.
- Artifact verification covers `widget-pomodoro.exe`, MSI and NSIS.
- `.pfx`, private key and local Tauri signing override files are ignored.
- No runtime permissions, updater, telemetry or remote runtime content are introduced.

## Verification

```powershell
npm test
git diff --check
rg -n "pfx|p12|pvk|private key|certificateThumbprint|signCommand|signtool|timestampUrl" docs .gitignore src-tauri/tauri.conf.json
git status --short --branch
```

## Evidence

- `npm test`: passed, 14 test files and 59 tests.
- `git diff --check`: passed with only expected LF/CRLF working-copy warnings.
- Signing grep confirms documentation-only signing references and ignore rules; no signing material is present.

## Parent Plan Sync

- [x] Update `docs/plans/pomodoro-p9-distribution-hardening-plan.md`.
- [x] Update `docs/plans/pomodoro-master-plan.md`.
- [x] Update readiness and security baseline.
