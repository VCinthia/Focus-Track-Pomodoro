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
  type SessionState,
} from "../../domain/session";
import {
  closeCurrentWindow,
  registerCloseRequested,
  WindowControls,
} from "../windowControls";
import { useSessionAudio } from "../player";
import {
  canFinalizeSessionFromState,
  getFocusDurationOptions,
  shouldShowNextControl,
} from "./sessionControlModel";
import { createSessionFlowRailPlans } from "./sessionPlans";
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
  const autoTransitionKeyRef = useRef<string | null>(null);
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
      type: "FINALIZE_SESSION",
      timestampIso: createTimestampIso(),
    });
  }, [dispatchSessionEvent, sessionAudio.stopWithFadeOut]);
  const stopCurrentSession = useCallback(() => {
    void sessionAudio.stopWithFadeOut();
    dispatchSessionEvent({
      type: "STOP_SESSION",
      timestampIso: createTimestampIso(),
    });
  }, [dispatchSessionEvent, sessionAudio.stopWithFadeOut]);
  const discardCurrentSession = useCallback(() => {
    void sessionAudio.stopWithFadeOut();
    dispatchSessionEvent({
      type: "DISCARD_SESSION",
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

  useEffect(() => {
    if (
      sessionState.status !== "transition" ||
      !shouldAutoStartTransition(sessionState)
    ) {
      return;
    }

    const autoTransitionKey = createAutoTransitionKey(sessionState);
    if (autoTransitionKeyRef.current === autoTransitionKey) {
      return;
    }

    autoTransitionKeyRef.current = autoTransitionKey;
    sessionAudio.play(
      sessionState.next.audio,
      "Failed to play active session audio.",
      { fadeIn: true },
    );
    dispatchSessionEvent({
      type: "TRANSITION_DONE",
      timestampIso: createTimestampIso(),
    });
  }, [dispatchSessionEvent, sessionAudio.play, sessionState]);

  const showFinalizeSession =
    sessionState.status !== "starting" && sessionState.status !== "exit";
  const handleFinalizeSession = useCallback(() => {
    const currentState = sessionStateRef.current;

    if (
      canFinalizeSessionFromState(currentState) ||
      currentState.status === "completed"
    ) {
      finalizeCurrentSession();
      return;
    }

    void sessionAudio.stopWithFadeOut();
    dispatchSessionEvent({
      type: "CLOSE_APP",
      timestampIso: createTimestampIso(),
    });
  }, [dispatchSessionEvent, finalizeCurrentSession, sessionAudio.stopWithFadeOut]);
  const startFocus = (label: FocusNominalLabel) => {
    const requestId = startFocusRequestIdRef.current + 1;
    const requestedAtIso = createTimestampIso();
    startFocusRequestIdRef.current = requestId;
    sessionAudio.play(interludeAudio, "Failed to play transition audio.");

    void createSessionFlowRailPlans()
      .then((railPlans) => {
        if (startFocusRequestIdRef.current !== requestId) {
          return;
        }

        dispatchSessionEvent({
          type: "START_FOCUS",
          plan: railPlans[label],
          railPlans,
          timestampIso: requestedAtIso,
        });
      })
      .catch((error) => {
        console.error("Failed to create focus session plan.", error);
      });
  };
  const controls = (
    <WindowControls
      showFinalizeSession={showFinalizeSession}
      onFinalizeSession={handleFinalizeSession}
    />
  );

  if (sessionState.status === "starting") {
    return (
      <SessionPanel
        ariaLabel="Loading session flow"
        controls={controls}
        frameKind="frame-start"
      >
        <FigmaHero variant="start" />
        <FigmaPill>Starting . . 🔍</FigmaPill>
      </SessionPanel>
    );
  }

  if (sessionState.status === "select") {
    return (
      <SessionPanel
        ariaLabel="Session selector"
        controls={controls}
        frameKind="frame-select"
      >
        <FigmaHero variant="phone" />
        <FigmaPill>How long would you like to focus?</FigmaPill>
        <div className="focus-grid figma-focus-grid" aria-label="Focus duration options">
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
      </SessionPanel>
    );
  }

  if (sessionState.status === "transition") {
    const transitionCopy = getTransitionCopy(sessionState);

    return (
      <SessionPanel
        ariaLabel="Session transition"
        controls={controls}
        frameKind={transitionCopy.frameKind}
      >
        <FigmaHero variant={transitionCopy.heroVariant} />
        <FigmaPill>{transitionCopy.body}</FigmaPill>
        <TransitionDurationRail
          activeLabel={transitionCopy.activeLabel}
          onStart={() => {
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
        />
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
        onStop={() => {
          stopCurrentSession();
        }}
        onDiscard={() => {
          discardCurrentSession();
        }}
        onNext={() => {
          void sessionAudio.stopWithFadeOut();
          dispatchSessionEvent({
            type: "NEXT",
            timestampIso: createTimestampIso(),
          });
        }}
      />
    );
  }

  if (sessionState.status === "exit") {
    return (
      <SessionPanel
        ariaLabel="Session exit"
        controls={controls}
        frameKind="frame-goodbye"
      >
        <FigmaHero variant="start" />
        <FigmaPill>GoodBye 🔍</FigmaPill>
      </SessionPanel>
    );
  }

  return (
    <SessionPanel
      ariaLabel="Session completed"
      controls={controls}
      frameKind="frame-completed"
    >
      <FigmaHero variant="focus-30" />
      <FigmaTimerStrip
        elapsedText="00:00"
        remainingText="-30:00"
        progress={0}
      />
      <FigmaPill emphasis>Session completed — break starts in 3... 2... 1</FigmaPill>
      <DailyFocusCounter completedFocusToday={completedFocusToday} />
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
      You've completed {completedFocusToday} sessions today.
    </p>
  );
}

type FigmaHeroVariant =
  | "start"
  | "phone"
  | "focus-15"
  | "rest"
  | "focus-30"
  | "focus-45";

const figmaHeroSourceByVariant: Record<FigmaHeroVariant, string> = {
  start: "/figma-assets/hero-start.png",
  phone: "/figma-assets/hero-phone.png",
  "focus-15": "/figma-assets/hero-focus-15.png",
  rest: "/figma-assets/hero-rest.png",
  "focus-30": "/figma-assets/hero-focus-30.png",
  "focus-45": "/figma-assets/hero-focus-45.png",
};

function FigmaHero({ variant }: { readonly variant: FigmaHeroVariant }) {
  return (
    <img
      className={`figma-hero figma-hero-${variant}`}
      src={figmaHeroSourceByVariant[variant]}
      alt=""
      draggable={false}
    />
  );
}

function FigmaPill({
  children,
  emphasis = false,
}: {
  readonly children: ReactNode;
  readonly emphasis?: boolean;
}) {
  return (
    <p className={`figma-pill${emphasis ? " emphasis" : ""}`}>{children}</p>
  );
}

function FigmaTimerStrip({
  elapsedText,
  remainingText,
  progress,
}: {
  readonly elapsedText: string;
  readonly remainingText: string;
  readonly progress: number;
}) {
  return (
    <div className="figma-timer-strip" aria-live="polite">
      <div className="figma-timer-row">
        <span>{elapsedText}</span>
        <span>{remainingText}</span>
      </div>
      <progress
        className="figma-progress"
        max={1}
        value={Math.min(Math.max(progress, 0), 1)}
      />
    </div>
  );
}

function FigmaControlRow({
  isPaused,
  showNext,
  onBack,
  onPlayPause,
  onStop,
  onNext,
}: {
  readonly isPaused: boolean;
  readonly showNext: boolean;
  readonly onBack: () => void;
  readonly onPlayPause: () => void;
  readonly onStop: () => void;
  readonly onNext: () => void;
}) {
  return (
    <div className="figma-control-row" aria-label="Session controls">
      <button
        className="figma-icon-button"
        type="button"
        aria-label="Back"
        title="Back"
        onClick={onBack}
      >
        ↶
      </button>
      <button
        className="figma-icon-button primary"
        type="button"
        aria-label={isPaused ? "Resume" : "Pause"}
        title={isPaused ? "Resume" : "Pause"}
        onClick={onPlayPause}
      >
        ▶
      </button>
      {showNext ? (
        <button
          className="figma-icon-button"
          type="button"
          aria-label="Next"
          title="Next"
          onClick={onNext}
        >
          ⏭
        </button>
      ) : (
        <button
          className="figma-icon-button"
          type="button"
          aria-label="Stop"
          title="Stop"
          onClick={onStop}
        >
          ■
        </button>
      )}
    </div>
  );
}

function TransitionDurationRail({
  activeLabel,
  onStart,
}: {
  readonly activeLabel: FocusNominalLabel;
  readonly onStart: () => void;
}) {
  return (
    <div className="transition-duration-rail" aria-label="Next focus duration">
      {getFocusDurationOptions().map((label) => {
        const isActive = label === activeLabel;

        return (
          <button
            className={`transition-duration-button${isActive ? " active" : ""}`}
            key={label}
            type="button"
            aria-label={isActive ? `Start ${label} minutes` : `${label} minutes`}
            disabled={!isActive}
            onClick={onStart}
          >
            {label}'
          </button>
        );
      })}
    </div>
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
  readonly onStop: () => void;
  readonly onDiscard: () => void;
  readonly onNext: () => void;
}

function ActiveSessionPanel({
  sessionState,
  timerSnapshot,
  controls,
  onPause,
  onPlay,
  onStop,
  onDiscard,
  onNext,
}: ActiveSessionPanelProps) {
  const isPaused = sessionState.playback === "paused";
  const title =
    sessionState.status === "focus"
      ? `Focus: ${sessionState.plan.nominalLabel} minutes`
      : "Relax: 5 minutes";
  const frameKind = getActiveFrameKind(sessionState);
  const heroVariant = getActiveHeroVariant(sessionState);
  const remainingText = formatFigmaRemainingText(
    timerSnapshot?.remainingText ?? "00:00",
  );

  return (
    <SessionPanel
      ariaLabel={`${sessionState.status} session`}
      controls={controls}
      frameKind={frameKind}
    >
      <FigmaHero variant={heroVariant} />
      <FigmaTimerStrip
        elapsedText={timerSnapshot?.elapsedText ?? "00:00"}
        remainingText={remainingText}
        progress={Math.min(timerSnapshot?.progress ?? 0, 1)}
      />
      <FigmaPill>
        {title} | Now Playing: {sessionState.plan.audio.displayName}
      </FigmaPill>
      <FigmaControlRow
        isPaused={isPaused}
        showNext={shouldShowNextControl(sessionState)}
        onBack={onDiscard}
        onPlayPause={isPaused ? onPlay : onPause}
        onStop={onStop}
        onNext={onNext}
      />
    </SessionPanel>
  );
}

function SessionPanel({
  ariaLabel,
  controls,
  frameKind,
  children,
}: {
  readonly ariaLabel: string;
  readonly controls: ReactNode;
  readonly frameKind: string;
  readonly children: ReactNode;
}) {
  return (
    <section className={`panel ${frameKind}`} aria-label={ariaLabel}>
      {controls}
      <div className="panel-content" key={frameKind}>
        {children}
      </div>
    </section>
  );
}

function shouldPlayInterludeAfterComplete(
  sessionState: SessionState,
): sessionState is Extract<SessionState, { status: "break" }> {
  return sessionState.status === "break";
}

function getActiveFrameKind(
  sessionState: Extract<SessionState, { status: "focus" | "break" }>,
): string {
  if (sessionState.status === "break") {
    return sessionState.railPosition === "15" ? "frame-rest-a" : "frame-rest-b";
  }

  return `frame-focus-${sessionState.plan.nominalLabel}`;
}

function getActiveHeroVariant(
  sessionState: Extract<SessionState, { status: "focus" | "break" }>,
): FigmaHeroVariant {
  if (sessionState.status === "break") {
    return "rest";
  }

  return getFocusHeroVariant(sessionState.plan.nominalLabel);
}

function getFocusHeroVariant(label: FocusNominalLabel): FigmaHeroVariant {
  if (label === "15") {
    return "focus-15";
  }

  if (label === "30") {
    return "focus-30";
  }

  return "focus-45";
}

function formatFigmaRemainingText(remainingText: string): string {
  if (remainingText.startsWith("-") || remainingText.startsWith("--")) {
    return remainingText;
  }

  return `-${remainingText}`;
}

function getTransitionCopy(
  sessionState: Extract<SessionState, { status: "transition" }>,
): {
  readonly frameKind: string;
  readonly heroVariant: FigmaHeroVariant;
  readonly activeLabel: FocusNominalLabel;
  readonly body: string;
} {
  if (sessionState.next.kind === "break") {
    return {
      frameKind: "frame-rest-pending",
      heroVariant: "rest",
      activeLabel: sessionState.railPosition,
      body: "Begin the reset frame when you are ready.",
    };
  }

  if (sessionState.next.nominalLabel === "30") {
    return {
      frameKind: "frame-transition-one",
      heroVariant: "phone",
      activeLabel: "30",
      body: "Enjoy your focus track ✨",
    };
  }

  if (sessionState.next.nominalLabel === "45") {
    return {
      frameKind: "frame-transition-two",
      heroVariant: "phone",
      activeLabel: "45",
      body: "Focus mode begins in 3... 2... 1",
    };
  }

  return {
    frameKind: "frame-start-focus",
    heroVariant: getFocusHeroVariant(sessionState.next.nominalLabel),
    activeLabel: sessionState.next.nominalLabel,
    body: `Focus: ${sessionState.next.nominalLabel} minutes`,
  };
}

function shouldAutoStartTransition(
  sessionState: Extract<SessionState, { status: "transition" }>,
): boolean {
  if (sessionState.next.kind === "break") {
    return true;
  }

  if (!sessionState.latestResult) {
    return true;
  }

  return (
    sessionState.latestResult.kind === "break" &&
    sessionState.latestResult.outcome === "skipped"
  );
}

function createAutoTransitionKey(
  sessionState: Extract<SessionState, { status: "transition" }>,
): string {
  const resultKey = sessionState.latestResult?.id ?? "initial";

  return [
    sessionState.startedAtIso,
    sessionState.next.kind,
    sessionState.next.nominalLabel,
    resultKey,
  ].join(":");
}

function createTimestampIso(): string {
  return new Date().toISOString();
}
