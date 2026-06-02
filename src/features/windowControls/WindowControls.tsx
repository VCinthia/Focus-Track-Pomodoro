interface WindowControlsProps {
  readonly canFinalizeSession: boolean;
  readonly onFinalizeSession: () => void;
  readonly onClose: () => void;
}

export function WindowControls({
  canFinalizeSession,
  onFinalizeSession,
  onClose,
}: WindowControlsProps) {
  return (
    <nav className="window-controls" aria-label="Window controls">
      {canFinalizeSession ? (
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
