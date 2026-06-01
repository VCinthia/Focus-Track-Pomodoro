import { useEffect, useReducer, type ReactNode } from "react";
import {
  focusNominalLabels,
  initialSessionState,
  sessionReducer,
  type SessionResult,
  type SessionState,
} from "../../domain/session";
import { pomodoroMarkAsset } from "../../assets/visualAssets";
import { createSessionFlowFocusPlan } from "./sessionPlans";
import { useSessionTimer } from "./useSessionTimer";

export function SessionFlow() {
  const [sessionState, dispatch] = useReducer(
    sessionReducer,
    initialSessionState,
  );
  const timerSnapshot = useSessionTimer(sessionState);

  useEffect(() => {
    dispatch({ type: "APP_STARTED" });
  }, []);

  useEffect(() => {
    if (!timerSnapshot?.isComplete) {
      return;
    }

    if (sessionState.status === "focus") {
      dispatch({ type: "FOCUS_COMPLETED" });
    }

    if (sessionState.status === "break") {
      dispatch({ type: "BREAK_COMPLETED" });
    }
  }, [sessionState.status, timerSnapshot?.isComplete]);

  if (sessionState.status === "starting") {
    return (
      <SessionPanel ariaLabel="Loading session flow">
        <div className="status-card">
          <PomodoroMark />
          <p>Starting...</p>
        </div>
      </SessionPanel>
    );
  }

  if (sessionState.status === "select") {
    return (
      <SessionPanel ariaLabel="Session selector">
        <SessionHeader eyebrow="Widget Pomodoro" title="Choose focus" />
        <div className="focus-grid" aria-label="Focus duration options">
          {focusNominalLabels.map((label) => (
            <button
              className="duration-button"
              key={label}
              type="button"
              onClick={() =>
                dispatch({
                  type: "START_FOCUS",
                  plan: createSessionFlowFocusPlan(label),
                })
              }
            >
              <span>{label}</span>
              <small>min</small>
            </button>
          ))}
        </div>
        {sessionState.lastResult ? (
          <SessionResultSummary result={sessionState.lastResult} />
        ) : null}
      </SessionPanel>
    );
  }

  if (sessionState.status === "transition") {
    const nextLabel =
      sessionState.next.kind === "focus"
        ? `${sessionState.next.nominalLabel} minute focus`
        : `${sessionState.next.nominalLabel} minute break`;

    return (
      <SessionPanel ariaLabel="Session transition">
        <SessionHeader eyebrow="Up next" title={nextLabel} />
        <AudioLabel displayName={sessionState.next.audio.displayName} />
        <div className="button-row">
          <button
            className="primary-button"
            type="button"
            onClick={() => dispatch({ type: "TRANSITION_DONE" })}
          >
            Start
          </button>
          <button
            className="secondary-button"
            type="button"
            onClick={() => dispatch({ type: "CANCEL_SESSION" })}
          >
            Cancel
          </button>
        </div>
      </SessionPanel>
    );
  }

  if (sessionState.status === "focus" || sessionState.status === "break") {
    return (
      <ActiveSessionPanel
        sessionState={sessionState}
        timerSnapshot={timerSnapshot}
        onPause={() => dispatch({ type: "PAUSE" })}
        onPlay={() => dispatch({ type: "PLAY" })}
        onCancel={() => dispatch({ type: "CANCEL_SESSION" })}
        onComplete={() =>
          dispatch({
            type:
              sessionState.status === "focus"
                ? "FOCUS_COMPLETED"
                : "BREAK_COMPLETED",
          })
        }
        onSkipBreak={() => dispatch({ type: "SKIP_BREAK" })}
      />
    );
  }

  if (sessionState.status === "exit") {
    return (
      <SessionPanel ariaLabel="Session exit">
        <SessionHeader eyebrow="Session closed" title="Done" />
        {sessionState.lastResult ? (
          <SessionResultSummary result={sessionState.lastResult} />
        ) : null}
      </SessionPanel>
    );
  }

  return (
    <SessionPanel ariaLabel="Session completed">
      <SessionResultSummary result={sessionState.result} />
    </SessionPanel>
  );
}

interface ActiveSessionPanelProps {
  readonly sessionState: Extract<
    SessionState,
    { status: "focus" | "break" }
  >;
  readonly timerSnapshot: ReturnType<typeof useSessionTimer>;
  readonly onPause: () => void;
  readonly onPlay: () => void;
  readonly onCancel: () => void;
  readonly onComplete: () => void;
  readonly onSkipBreak: () => void;
}

function ActiveSessionPanel({
  sessionState,
  timerSnapshot,
  onPause,
  onPlay,
  onCancel,
  onComplete,
  onSkipBreak,
}: ActiveSessionPanelProps) {
  const isPaused = sessionState.playback === "paused";
  const title =
    sessionState.status === "focus"
      ? `${sessionState.plan.nominalLabel} minute focus`
      : `${sessionState.plan.nominalLabel} minute break`;

  return (
    <SessionPanel ariaLabel={`${sessionState.status} session`}>
      <SessionHeader eyebrow={sessionState.status} title={title} />
      <AudioLabel displayName={sessionState.plan.audio.displayName} />
      <div className="timer-readout" aria-live="polite">
        {timerSnapshot?.remainingText ?? "00:00"}
      </div>
      <progress
        className="timer-progress"
        max={1}
        value={Math.min(timerSnapshot?.progress ?? 0, 1)}
      />
      <p className="timer-meta">
        Elapsed {timerSnapshot?.elapsedText ?? "00:00"}
      </p>
      <div className="button-row">
        <button
          className="primary-button"
          type="button"
          onClick={isPaused ? onPlay : onPause}
        >
          {isPaused ? "Resume" : "Pause"}
        </button>
        <button className="secondary-button" type="button" onClick={onComplete}>
          Complete
        </button>
        {sessionState.status === "break" ? (
          <button
            className="secondary-button"
            type="button"
            onClick={onSkipBreak}
          >
            Skip
          </button>
        ) : null}
        <button className="secondary-button" type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </SessionPanel>
  );
}

function SessionResultSummary({ result }: { readonly result: SessionResult }) {
  return (
    <p className="result-summary">
      Last {result.kind}: {result.nominalLabel} min {result.outcome}
    </p>
  );
}

function SessionPanel({
  ariaLabel,
  children,
}: {
  readonly ariaLabel: string;
  readonly children: ReactNode;
}) {
  return (
    <section className="panel" aria-label={ariaLabel}>
      {children}
    </section>
  );
}

function SessionHeader({
  eyebrow,
  title,
}: {
  readonly eyebrow: string;
  readonly title: string;
}) {
  return (
    <div className="session-header">
      <PomodoroMark />
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
      </div>
    </div>
  );
}

function AudioLabel({ displayName }: { readonly displayName: string }) {
  return <p className="audio-label">Now Playing: {displayName}</p>;
}

function PomodoroMark() {
  return (
    <span
      className={pomodoroMarkAsset.className}
      role="img"
      aria-label={pomodoroMarkAsset.title}
    >
      <span className="brand-mark-hand" />
    </span>
  );
}
