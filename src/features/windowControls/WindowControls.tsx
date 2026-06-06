interface WindowControlsProps {
  readonly showFinalizeSession: boolean;
  readonly onFinalizeSession: () => void;
}

export function WindowControls({
  showFinalizeSession,
  onFinalizeSession,
}: WindowControlsProps) {
  return (
    <nav className="window-controls" aria-label="Window controls">
      <span className="window-title">✨ Single Focus Track</span>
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
    </nav>
  );
}
