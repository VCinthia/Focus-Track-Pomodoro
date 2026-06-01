import { useEffect, useReducer } from "react";
import {
  focusNominalLabels,
  initialSessionState,
  sessionReducer,
  type SessionResult,
  type SessionState,
} from "../../domain/session";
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
      <section className="panel" aria-label="Loading session flow">
        <p>Starting...</p>
      </section>
    );
  }

  if (sessionState.status === "select") {
    return (
      <section className="panel" aria-label="Session selector">
        <p className="eyebrow">Widget Pomodoro</p>
        <h1>Choose focus</h1>
        <div className="button-row" aria-label="Focus duration options">
          {focusNominalLabels.map((label) => (
            <button
              className="primary-button"
              key={label}
              type="button"
              onClick={() =>
                dispatch({
                  type: "START_FOCUS",
                  plan: createSessionFlowFocusPlan(label),
                })
              }
            >
              {label}
            </button>
          ))}
        </div>
        {sessionState.lastResult ? (
          <SessionResultSummary result={sessionState.lastResult} />
        ) : null}
      </section>
    );
  }

  if (sessionState.status === "transition") {
    const nextLabel =
      sessionState.next.kind === "focus"
        ? `${sessionState.next.nominalLabel} minute focus`
        : `${sessionState.next.nominalLabel} minute break`;

    return (
      <section className="panel" aria-label="Session transition">
        <p className="eyebrow">Up next</p>
        <h1>{nextLabel}</h1>
        <p>Now Playing: {sessionState.next.audio.displayName}</p>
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
      </section>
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
      <section className="panel" aria-label="Session exit">
        <p className="eyebrow">Session closed</p>
        {sessionState.lastResult ? (
          <SessionResultSummary result={sessionState.lastResult} />
        ) : null}
      </section>
    );
  }

  return (
    <section className="panel" aria-label="Session completed">
      <SessionResultSummary result={sessionState.result} />
    </section>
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
    <section className="panel" aria-label={`${sessionState.status} session`}>
      <p className="eyebrow">{sessionState.status}</p>
      <h1>{title}</h1>
      <p>Now Playing: {sessionState.plan.audio.displayName}</p>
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
    </section>
  );
}

function SessionResultSummary({ result }: { readonly result: SessionResult }) {
  return (
    <p className="result-summary">
      Last {result.kind}: {result.nominalLabel} min {result.outcome}
    </p>
  );
}
