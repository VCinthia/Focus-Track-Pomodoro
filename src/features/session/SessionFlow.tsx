import {
  useCallback,
  useEffect,
  useReducer,
  useRef,
  type ReactNode,
} from "react";
import {
  initialSessionState,
  interludeAudio,
  sessionReducer,
  type FocusNominalLabel,
  type SessionEvent,
  type SessionResult,
  type SessionState,
} from "../../domain/session";
import { pomodoroMarkAsset } from "../../assets/visualAssets";
import {
  closeCurrentWindow,
  registerCloseRequested,
  WindowControls,
} from "../windowControls";
import { useSessionAudio } from "../player";
import {
  canFinalizeSessionFromState,
  getActiveSessionControlModel,
  getFocusDurationOptions,
} from "./sessionControlModel";
import { createSessionFlowFocusPlan } from "./sessionPlans";
import { usePersistedSessionLog } from "./usePersistedSessionLog";
import { useSessionTimer } from "./useSessionTimer";

export function SessionFlow() {
  const [sessionState, dispatch] = useReducer(
    sessionReducer,
    initialSessionState,
  );
  const startFocusRequestIdRef = useRef(0);
  const sessionStateRef = useRef(sessionState);
  const closeInProgressRef = useRef(false);
  const timerSnapshot = useSessionTimer(sessionState);
  const sessionAudio = useSessionAudio(sessionState);
  const { completedFocusToday, persistResultFromState } =
    usePersistedSessionLog(sessionState);
  const dispatchSessionEvent = useCallback(
    (event: SessionEvent) => {
      const nextState = sessionReducer(sessionStateRef.current, event);
      persistResultFromState(nextState);
      sessionStateRef.current = nextState;
      dispatch(event);

      return nextState;
    },
    [persistResultFromState],
  );

  const completeActiveSession = useCallback(
    (
      activeSessionState: Extract<
        SessionState,
        { status: "focus" | "break" }
      >,
    ) => {
      void sessionAudio.stopWithFadeOut().then((stoppedCurrentTrack) => {
        if (
          stoppedCurrentTrack &&
          shouldPlayInterludeAfterComplete(activeSessionState)
        ) {
          sessionAudio.play(interludeAudio, "Failed to play transition audio.");
        }
      });

      dispatchSessionEvent({
        type:
          activeSessionState.status === "focus"
            ? "FOCUS_COMPLETED"
            : "BREAK_COMPLETED",
        timestampIso: createTimestampIso(),
      });
    },
    [dispatchSessionEvent, sessionAudio.play, sessionAudio.stopWithFadeOut],
  );
  const finalizeCurrentSession = useCallback(() => {
    void sessionAudio.stopWithFadeOut();
    dispatchSessionEvent({
      type: "CANCEL_SESSION",
      timestampIso: createTimestampIso(),
    });
  }, [dispatchSessionEvent, sessionAudio.stopWithFadeOut]);
  const closeApplication = useCallback(() => {
    if (closeInProgressRef.current) {
      return;
    }

    closeInProgressRef.current = true;
    dispatchSessionEvent({
      type: "CLOSE_APP",
      timestampIso: createTimestampIso(),
    });

    void sessionAudio.stopWithFadeOut().finally(() => {
      void closeCurrentWindow();
    });
  }, [dispatchSessionEvent, sessionAudio.stopWithFadeOut]);

  useEffect(() => {
    sessionStateRef.current = sessionState;
  }, [sessionState]);

  useEffect(() => {
    dispatchSessionEvent({ type: "APP_STARTED" });
  }, [dispatchSessionEvent]);

  useEffect(() => {
    let didUnmount = false;
    let unlisten = () => {};

    void registerCloseRequested((event) => {
      if (closeInProgressRef.current) {
        return;
      }

      event.preventDefault();
      closeApplication();
    }).then((registeredUnlisten) => {
      if (didUnmount) {
        registeredUnlisten();
        return;
      }

      unlisten = registeredUnlisten;
    });

    return () => {
      didUnmount = true;
      unlisten();
    };
  }, [closeApplication]);

  useEffect(() => {
    if (!timerSnapshot?.isComplete) {
      return;
    }

    if (sessionState.status === "focus") {
      completeActiveSession(sessionState);
    }

    if (sessionState.status === "break") {
      completeActiveSession(sessionState);
    }
  }, [
    completeActiveSession,
    sessionState,
    sessionState.status,
    timerSnapshot?.isComplete,
  ]);

  const canFinalizeSession = canFinalizeSessionFromState(sessionState);
  const startFocus = (label: FocusNominalLabel) => {
    const requestId = startFocusRequestIdRef.current + 1;
    const requestedAtIso = createTimestampIso();
    startFocusRequestIdRef.current = requestId;
    sessionAudio.play(interludeAudio, "Failed to play transition audio.");

    void createSessionFlowFocusPlan(label)
      .then((plan) => {
        if (startFocusRequestIdRef.current !== requestId) {
          return;
        }

        dispatchSessionEvent({
          type: "START_FOCUS",
          plan,
          timestampIso: requestedAtIso,
        });
      })
      .catch((error) => {
        console.error("Failed to create focus session plan.", error);
      });
  };
  const controls = (
    <WindowControls
      canFinalizeSession={canFinalizeSession}
      onFinalizeSession={finalizeCurrentSession}
      onClose={closeApplication}
    />
  );

  if (sessionState.status === "starting") {
    return (
      <SessionPanel ariaLabel="Loading session flow" controls={controls}>
        <div className="status-card">
          <PomodoroMark />
          <p>Starting...</p>
        </div>
      </SessionPanel>
    );
  }

  if (sessionState.status === "select") {
    return (
      <SessionPanel ariaLabel="Session selector" controls={controls}>
        <SessionHeader eyebrow="Widget Pomodoro" title="Choose focus" />
        <DailyFocusCounter completedFocusToday={completedFocusToday} />
        <div className="focus-grid" aria-label="Focus duration options">
          {getFocusDurationOptions().map((label) => (
            <button
              className="duration-button"
              key={label}
              type="button"
              onClick={() => startFocus(label)}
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
      <SessionPanel ariaLabel="Session transition" controls={controls}>
        <SessionHeader eyebrow="Up next" title={nextLabel} />
        <AudioLabel displayName={interludeAudio.displayName} />
        <div className="button-row">
          <button
            className="primary-button"
            type="button"
            onClick={() => {
              sessionAudio.play(
                sessionState.next.audio,
                "Failed to play active session audio.",
                { fadeIn: true },
              );
              dispatchSessionEvent({
                type: "TRANSITION_DONE",
                timestampIso: createTimestampIso(),
              });
            }}
          >
            Start
          </button>
          <button
            className="secondary-button"
            type="button"
            onClick={() => {
              finalizeCurrentSession();
            }}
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
        controls={controls}
        onPause={() => {
          sessionAudio.pause();
          dispatchSessionEvent({
            type: "PAUSE",
            timestampIso: createTimestampIso(),
          });
        }}
        onPlay={() => {
          sessionAudio.play(
            sessionState.plan.audio,
            "Failed to play active session audio.",
          );
          dispatchSessionEvent({
            type: "PLAY",
            timestampIso: createTimestampIso(),
          });
        }}
        onCancel={() => {
          finalizeCurrentSession();
        }}
        onComplete={() => {
          completeActiveSession(sessionState);
        }}
        onSkipBreak={() => {
          void sessionAudio.stopWithFadeOut();
          dispatchSessionEvent({
            type: "SKIP_BREAK",
            timestampIso: createTimestampIso(),
          });
        }}
      />
    );
  }

  if (sessionState.status === "exit") {
    return (
      <SessionPanel ariaLabel="Session exit" controls={controls}>
        <SessionHeader eyebrow="Finalize session" title="Done" />
        {sessionState.lastResult ? (
          <SessionResultSummary result={sessionState.lastResult} />
        ) : null}
      </SessionPanel>
    );
  }

  return (
    <SessionPanel ariaLabel="Session completed" controls={controls}>
      <SessionResultSummary result={sessionState.result} />
    </SessionPanel>
  );
}

function DailyFocusCounter({
  completedFocusToday,
}: {
  readonly completedFocusToday: number;
}) {
  return (
    <p className="daily-counter" aria-live="polite">
      Focus today: {completedFocusToday}
    </p>
  );
}

interface ActiveSessionPanelProps {
  readonly sessionState: Extract<
    SessionState,
    { status: "focus" | "break" }
  >;
  readonly timerSnapshot: ReturnType<typeof useSessionTimer>;
  readonly controls: ReactNode;
  readonly onPause: () => void;
  readonly onPlay: () => void;
  readonly onCancel: () => void;
  readonly onComplete: () => void;
  readonly onSkipBreak: () => void;
}

function ActiveSessionPanel({
  sessionState,
  timerSnapshot,
  controls,
  onPause,
  onPlay,
  onCancel,
  onComplete,
  onSkipBreak,
}: ActiveSessionPanelProps) {
  const isPaused = sessionState.playback === "paused";
  const controlModel = getActiveSessionControlModel(sessionState);
  const title =
    sessionState.status === "focus"
      ? `${sessionState.plan.nominalLabel} minute focus`
      : `${sessionState.plan.nominalLabel} minute break`;

  return (
    <SessionPanel
      ariaLabel={`${sessionState.status} session`}
      controls={controls}
    >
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
          {controlModel.primaryPlaybackLabel}
        </button>
        <button className="secondary-button" type="button" onClick={onComplete}>
          {controlModel.completeLabel}
        </button>
        {controlModel.showSkipBreak ? (
          <button
            className="secondary-button"
            type="button"
            onClick={onSkipBreak}
          >
            {controlModel.skipBreakLabel}
          </button>
        ) : null}
        <button className="secondary-button" type="button" onClick={onCancel}>
          {controlModel.cancelLabel}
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
  controls,
  children,
}: {
  readonly ariaLabel: string;
  readonly controls: ReactNode;
  readonly children: ReactNode;
}) {
  return (
    <section className="panel" aria-label={ariaLabel}>
      {controls}
      <div className="panel-content">{children}</div>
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
      <span className="brand-mark-hand" aria-hidden="true" />
    </span>
  );
}

function shouldPlayInterludeAfterComplete(
  sessionState: SessionState,
): sessionState is Extract<SessionState, { status: "focus" }> {
  return (
    sessionState.status === "focus" &&
    (sessionState.plan.nominalLabel === "15" ||
      sessionState.plan.nominalLabel === "30")
  );
}

function createTimestampIso(): string {
  return new Date().toISOString();
}
