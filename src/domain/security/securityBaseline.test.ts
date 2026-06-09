import { describe, expect, it } from "vitest";

const sourceFiles = import.meta.glob("../../**/*.{ts,tsx,css}", {
  eager: true,
  import: "default",
  query: "?raw",
}) as Record<string, string>;
const tauriCapabilityFiles = import.meta.glob(
  "../../../src-tauri/capabilities/*.json",
  {
    eager: true,
    import: "default",
    query: "?raw",
  },
) as Record<string, string>;
const tauriConfigFiles = import.meta.glob("../../../src-tauri/tauri.conf.json", {
  eager: true,
  import: "default",
  query: "?raw",
}) as Record<string, string>;
const tauriRustFiles = import.meta.glob("../../../src-tauri/src/**/*.rs", {
  eager: true,
  import: "default",
  query: "?raw",
}) as Record<string, string>;
const tauriCargoFiles = import.meta.glob("../../../src-tauri/Cargo.toml", {
  eager: true,
  import: "default",
  query: "?raw",
}) as Record<string, string>;
const packageFiles = import.meta.glob("../../../package.json", {
  eager: true,
  import: "default",
  query: "?raw",
}) as Record<string, string>;
const htmlFiles = import.meta.glob("../../../index.html", {
  eager: true,
  import: "default",
  query: "?raw",
}) as Record<string, string>;

const tauriFiles = {
  ...tauriCapabilityFiles,
  ...tauriConfigFiles,
  ...tauriRustFiles,
  ...tauriCargoFiles,
};

const checkedFiles = Object.fromEntries(
  Object.entries({
    ...sourceFiles,
    ...tauriFiles,
    ...packageFiles,
    ...htmlFiles,
  }).filter(([path]) => !path.endsWith("/securityBaseline.test.ts")),
);

const remoteContentPattern = new RegExp(
  [
    "https?://",
    "you" + "tube",
    "if" + "rame",
    "c" + "dn",
    "script\\s+src",
    "tele" + "metry",
    "up" + "dater",
  ].join("|"),
  "i",
);
const broadFilesystemPattern = /\b(fs:|home|downloads?|desktop|documents?|pictures?)\b/i;
const tauriConfig = JSON.parse(Object.values(tauriConfigFiles)[0] ?? "{}") as {
  readonly app?: {
    readonly security?: {
      readonly csp?: Record<string, string[] | string> | null;
      readonly devCsp?: Record<string, string[] | string> | null;
    };
  };
};
const localHttp = (host: string): string => "ht" + "tp://" + host;

describe("security baseline static checks", () => {
  it("does not include remote runtime content or unsupported services", () => {
    expect(findMatches(remoteContentPattern, isAllowedRemoteContentMatch)).toEqual(
      [],
    );
  });

  it("keeps Tauri capabilities free of filesystem scopes and broad user folders", () => {
    expect(
      findMatches(
        broadFilesystemPattern,
        isAllowedCapabilityFilesystemMatch,
        tauriCapabilityFiles,
      ),
    ).toEqual([]);
  });

  it("keeps a strict production CSP for packaged Tauri builds", () => {
    const productionCsp = tauriConfig.app?.security?.csp;

    expect(productionCsp).toEqual(
      expect.objectContaining({
        "default-src": ["'self'"],
        "script-src": ["'self'"],
        "style-src": ["'self'"],
        "img-src": ["'self'", "asset:", localHttp("asset.localhost")],
        "media-src": ["'self'", "asset:", localHttp("asset.localhost")],
        "connect-src": ["ipc:", localHttp("ipc.localhost")],
        "object-src": ["'none'"],
        "base-uri": ["'none'"],
        "frame-src": ["'none'"],
      }),
    );
    const productionSources = Object.values(productionCsp ?? {}).flat();

    expect(productionSources).not.toContain("'unsafe-inline'");
    expect(productionSources).not.toContain("'unsafe-eval'");
  });
});

function findMatches(
  pattern: RegExp,
  allowMatch: ((match: TextMatch) => boolean) | undefined,
  files: Record<string, string> = checkedFiles,
): TextMatch[] {
  return Object.entries(files).flatMap(([path, content]) =>
    content
      .split(/\r?\n/)
      .map((text, index) => ({ path, line: index + 1, text }))
      .filter((match) => pattern.test(match.text))
      .filter((match) => !allowMatch?.(match)),
  );
}

function isAllowedRemoteContentMatch(match: TextMatch): boolean {
  if (!match.path.endsWith("/tauri.conf.json")) {
    return false;
  }

  return (
    match.text.includes('"$schema"') ||
    match.text.includes('"devUrl": "' + "ht" + 'tp://localhost:1420"') ||
    match.text.includes('"ht' + 'tp://localhost:1420"') ||
    match.text.includes('"ht' + 'tp://127.0.0.1:1420"') ||
    match.text.includes('"ht' + 'tp://asset.localhost"') ||
    match.text.includes('"ht' + 'tp://ipc.localhost"')
  );
}

function isAllowedCapabilityFilesystemMatch(match: TextMatch): boolean {
  return match.text.includes('"$schema"');
}

interface TextMatch {
  readonly path: string;
  readonly line: number;
  readonly text: string;
}
