interface WindowControlsProps {
  readonly canFinalizeSession: boolean;
  readonly onMinimize: () => void;
  readonly onFinalizeSession: () => void;
  readonly onClose: () => void;
}

export function WindowControls({
  canFinalizeSession,
  onMinimize,
  onFinalizeSession,
  onClose,
}: WindowControlsProps) {
  return (
    <nav className="window-controls" aria-label="Window controls">
      <button
        className="window-control-button"
        type="button"
        aria-label="Minimize window"
        title="Minimize window"
        onClick={onMinimize}
      >
        -
      </button>
      {canFinalizeSession ? (
        <button
          className="window-control-button end"
          type="button"
          aria-label="End session"
          title="End session"
          onClick={onFinalizeSession}
        >
          End
        </button>
      ) : null}
      <button
        className="window-control-button close"
        type="button"
        aria-label="Close app"
        title="Close app"
        onClick={onClose}
      >
        x
      </button>
    </nav>
  );
}
