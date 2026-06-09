import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { WindowControls } from "./WindowControls";

describe("WindowControls", () => {
  it("renders the app-owned titlebar controls", () => {
    const markup = renderWindowControls(true);

    expect(markup).toContain("✨ Focus Track");
    expect(markup).not.toContain("✨ Single Focus Track");
    expect(markup).toContain('aria-label="Minimize app"');
    expect(markup).toContain('aria-label="Close app"');
    expect(markup).toContain("/figma-assets/icon-window-minimize.png");
    expect(markup).toContain("/figma-assets/icon-window-close.png");
  });

  it("keeps finalize session conditional", () => {
    expect(renderWindowControls(true)).toContain("Finalize session");
    expect(renderWindowControls(false)).not.toContain("Finalize session");
  });
});

function renderWindowControls(showFinalizeSession: boolean): string {
  return renderToStaticMarkup(
    <WindowControls
      showFinalizeSession={showFinalizeSession}
      onFinalizeSession={vi.fn()}
      onMinimizeWindow={vi.fn()}
      onCloseWindow={vi.fn()}
      onStartWindowDrag={vi.fn()}
    />,
  );
}
