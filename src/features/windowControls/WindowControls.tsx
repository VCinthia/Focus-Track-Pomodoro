import type { MouseEvent } from "react";

interface WindowControlsProps {
  readonly showFinalizeSession: boolean;
  readonly onFinalizeSession: () => void;
  readonly onMinimizeWindow: () => void;
  readonly onCloseWindow: () => void;
  readonly onStartWindowDrag: () => void;
}

export function WindowControls({
  showFinalizeSession,
  onFinalizeSession,
  onMinimizeWindow,
  onCloseWindow,
  onStartWindowDrag,
}: WindowControlsProps) {
  const handleDragMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    if (event.button !== 0) {
      return;
    }

    onStartWindowDrag();
  };

  return (
    <nav className="window-controls" aria-label="Window controls">
      <div
        className="window-drag-region"
        data-tauri-drag-region
        onMouseDown={handleDragMouseDown}
      >
        <span className="window-title">✨ Focus Track</span>
      </div>
      <div className="window-actions">
        {showFinalizeSession ? (
          <button
            className="window-control-button finalize"
            type="button"
            aria-label="Finalize session"
            title="Finalize session"
            onClick={onFinalizeSession}
          >
            Finalize session
          </button>
        ) : null}
        <button
          className="window-control-button icon-only minimize"
          type="button"
          aria-label="Minimize app"
          title="Minimize app"
          onClick={onMinimizeWindow}
        >
          <img
            src="/figma-assets/icon-window-minimize.png"
            alt=""
            aria-hidden="true"
            draggable={false}
          />
        </button>
        <button
          className="window-control-button icon-only close"
          type="button"
          aria-label="Close app"
          title="Close app"
          onClick={onCloseWindow}
        >
          <img
            src="/figma-assets/icon-window-close.png"
            alt=""
            aria-hidden="true"
            draggable={false}
          />
        </button>
      </div>
    </nav>
  );
}
