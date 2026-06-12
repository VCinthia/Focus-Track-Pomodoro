# Windows Code Signing - Widget Pomodoro

Date: 2026-06-10
Status: Defined - Certificate Pending

Source references:

- Tauri Windows code signing: https://v2.tauri.app/distribute/sign/windows/
- Tauri config `bundle.windows`: https://v2.tauri.app/reference/config/
- Microsoft SignTool: https://learn.microsoft.com/en-us/windows/win32/seccrypto/signtool

## Decision

Formal Windows distribution will use Authenticode signing for the release artifacts produced by `npm run tauri build`.

The signing material is environment-owned, not repository-owned:

- no `.pfx`, `.p12`, `.pvk`, private key, password or certificate secret is committed;
- certificate passwords live in a local password manager or CI secret store;
- local signing config lives in an ignored `src-tauri/tauri.windows.conf.json`;
- CI signing config is generated at build time from secrets if CI is added later.

## Certificate Requirement

Use a valid Windows code-signing certificate from a trusted CA or cloud signing service:

- Extended Key Usage includes Code Signing (`1.3.6.1.5.5.7.3.3`) or equivalent provider-managed signing policy;
- certificate is active, not expired and not revoked;
- private key is available only to the signing environment;
- for broad public downloads, prefer EV or reputable cloud signing because OV/IV certificates may still need SmartScreen reputation time.

For local/private sharing, unsigned builds can still run if the user accepts Windows warnings. For formal public distribution, unsigned artifacts are not acceptable.

## Tauri Signing Configuration

Default path after a certificate is acquired:

1. Import the certificate into the Windows certificate store for the signing user or configure provider-specific signing.
2. Create untracked `src-tauri/tauri.windows.conf.json`.
3. Add only certificate-specific values there.

Template:

```json
{
  "bundle": {
    "windows": {
      "digestAlgorithm": "sha256",
      "certificateThumbprint": "<SHA1_CERT_THUMBPRINT_FROM_CERT_STORE>",
      "timestampUrl": "<ISSUER_TIMESTAMP_URL>",
      "tsp": true
    }
  }
}
```

Notes:

- `digestAlgorithm` stays `sha256`.
- `certificateThumbprint` is the SHA1 thumbprint from the Windows certificate store.
- `timestampUrl` must come from the certificate issuer or signing service.
- Set `tsp` to `true` only for RFC 3161 timestamp servers; otherwise omit it or set it to `false` according to issuer guidance.
- Use Tauri `signCommand` only if the certificate provider requires a hardware token, Azure/cloud signing bridge or custom signing tool.

## Local Signing Flow

Run from `E:\02.FreelanceProjects\Pomodoro` after the ignored Windows signing config exists:

```powershell
npm test
npm run build
npm run tauri build
```

Tauri should sign the Windows bundle outputs when `bundle.windows` signing fields are available.

P9-W3 validates the local Visual Studio/Windows SDK repair: `npm run tauri build` now passes from plain PowerShell. If the SDK environment breaks again, use Developer PowerShell or the historical `VsDevCmd` command from earlier wave evidence as a diagnostic fallback.

## Verification

Use `signtool verify` from the Windows SDK:

```powershell
signtool verify /pa /v "src-tauri\target\release\focus-track.exe"
signtool verify /pa /v "src-tauri\target\release\bundle\msi\Focus Track_0.1.3_x64_en-US.msi"
signtool verify /pa /v "src-tauri\target\release\bundle\nsis\Focus Track_0.1.3_x64-setup.exe"
```

Acceptance:

- all three artifacts verify under the default Authenticode policy;
- SignTool output includes a valid signer and timestamp;
- no signing material appears in `git status`;
- `rg -n "pfx|private key|WINDOWS_CERTIFICATE_PASSWORD|certificateThumbprint" . -g "!node_modules/**" -g "!src-tauri/target/**"` does not expose secrets.

## Current Status

P9-W2 defines the signing decision, artifact targets, Tauri configuration path, secret boundary and verification commands.

P9-W4 updates the distribution identity to `Focus Track` and the Windows binary target to `focus-track.exe`. P9-W5 keeps that identity and updates the icon source to the key illustration at version `0.1.2`. P9-W6 keeps the same key artwork, rounds the icon corners and bumps the build to `0.1.3`. The `identifier` remains `com.cinthiarv.widgetpomodoro` for upgrade and storage continuity.

Pending before signed public distribution:

- choose and acquire the certificate or cloud signing provider;
- create the ignored local/CI signing config;
- run the signed release build;
- verify the exe, MSI and NSIS signatures.
