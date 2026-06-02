import {
  type ActiveBreakSessionState,
  type ActiveFocusSessionState,
  breakSessionPlan,
  type FocusNominalLabel,
  type PlannedDuration,
  type SessionEvent,
  type SessionPlan,
  type SessionResult,
  type SessionState,
} from "./sessionTypes";

export const initialSessionState: SessionState = {
  status: "starting",
};

export function sessionReducer(
  state: SessionState,
  event: SessionEvent,
): SessionState {
  switch (event.type) {
    case "APP_STARTED":
      return { status: "select" };

    case "START_FOCUS":
      ensurePositiveDuration(event.plan.plannedDuration);
      return {
        status: "transition",
        next: event.plan,
        startedAtIso: getEventTimestampIso(event.timestampIso),
      };

    case "TRANSITION_DONE":
      return completeTransition(state, event.timestampIso);

    case "PAUSE":
      return setPlayback(state, "paused");

    case "PLAY":
      return setPlayback(state, "playing");

    case "TICK":
    case "MINIMIZE_WINDOW":
      return state;

    case "FOCUS_COMPLETED":
      return completeFocus(state, event.timestampIso);

    case "BREAK_COMPLETED":
      return completeBreak(state, event.timestampIso);

    case "SKIP_BREAK":
      return skipBreak(state, event.timestampIso);

    case "CANCEL_SESSION":
      return cancelSession(state, event.timestampIso);

    case "CLOSE_APP":
      return closeApp(state, event.timestampIso);
  }
}

function completeTransition(
  state: SessionState,
  timestampIso?: string,
): SessionState {
  if (state.status !== "transition") {
    return state;
  }

  const startedAtIso = getEventTimestampIso(timestampIso);

  if (state.next.kind === "focus") {
    return {
      status: "focus",
      plan: state.next,
      playback: "playing",
      startedAtIso,
    };
  }

  if (!state.previousFocusResult) {
    return state;
  }

  return {
    status: "break",
    plan: state.next,
    playback: "playing",
    startedAtIso,
    focusResult: state.previousFocusResult,
  };
}

function completeFocus(
  state: SessionState,
  timestampIso?: string,
): SessionState {
  if (state.status !== "focus") {
    return state;
  }

  const endedAtIso = getEventTimestampIso(timestampIso);
  const result = createResult(
    state.plan,
    "completed",
    state.startedAtIso,
    endedAtIso,
  );

  if (shouldPrepareBreak(state.plan.nominalLabel)) {
    return {
      status: "transition",
      next: breakSessionPlan,
      startedAtIso: endedAtIso,
      previousFocusResult: result,
    };
  }

  return {
    status: "select",
    lastResult: result,
  };
}

function completeBreak(
  state: SessionState,
  timestampIso?: string,
): SessionState {
  if (state.status !== "break") {
    return state;
  }

  return {
    status: "select",
    lastResult: createResult(
      state.plan,
      "completed",
      state.startedAtIso,
      getEventTimestampIso(timestampIso),
    ),
  };
}

function skipBreak(
  state: SessionState,
  timestampIso?: string,
): SessionState {
  if (state.status !== "break") {
    return state;
  }

  return {
    status: "select",
    lastResult: createResult(
      state.plan,
      "skipped",
      state.startedAtIso,
      getEventTimestampIso(timestampIso),
    ),
  };
}

function cancelSession(
  state: SessionState,
  timestampIso?: string,
): SessionState {
  const endedAtIso = getEventTimestampIso(timestampIso);

  switch (state.status) {
    case "transition":
      return {
        status: "select",
        lastResult: createResult(
          state.next,
          "interrupted",
          state.startedAtIso,
          endedAtIso,
        ),
      };
    case "focus":
      return {
        status: "select",
        lastResult: createResult(
          state.plan,
          "interrupted",
          state.startedAtIso,
          endedAtIso,
        ),
      };
    case "break":
      return {
        status: "select",
        lastResult: createResult(
          state.plan,
          "interrupted",
          state.startedAtIso,
          endedAtIso,
        ),
      };
    default:
      return state;
  }
}

function closeApp(
  state: SessionState,
  timestampIso?: string,
): SessionState {
  const endedAtIso = getEventTimestampIso(timestampIso);

  switch (state.status) {
    case "transition":
      return {
        status: "exit",
        lastResult: createResult(
          state.next,
          "interrupted",
          state.startedAtIso,
          endedAtIso,
        ),
      };
    case "focus":
      return {
        status: "exit",
        lastResult: createResult(
          state.plan,
          "interrupted",
          state.startedAtIso,
          endedAtIso,
        ),
      };
    case "break":
      return {
        status: "exit",
        lastResult: createResult(
          state.plan,
          "interrupted",
          state.startedAtIso,
          endedAtIso,
        ),
      };
    case "select":
      return {
        status: "exit",
        lastResult: state.lastResult,
      };
    case "completed":
      return {
        status: "exit",
        lastResult: state.result,
      };
    case "exit":
      return state;
    default:
      return { status: "exit" };
  }
}

function setPlayback(
  state: SessionState,
  playback: ActiveFocusSessionState["playback"],
): SessionState {
  if (state.status === "focus" || state.status === "break") {
    return {
      ...state,
      playback,
    } satisfies ActiveFocusSessionState | ActiveBreakSessionState;
  }

  return state;
}

function createResult(
  plan: SessionPlan,
  outcome: SessionResult["outcome"],
  startedAtIso: string,
  endedAtIso: string,
): SessionResult {
  return {
    id: createResultId(plan, outcome, startedAtIso, endedAtIso),
    kind: plan.kind,
    nominalLabel: plan.nominalLabel,
    audio: plan.audio,
    plannedDuration: plan.plannedDuration,
    outcome,
    startedAtIso,
    endedAtIso,
    countsAsCompleted: plan.kind === "focus" && outcome === "completed",
  };
}

function shouldPrepareBreak(nominalLabel: FocusNominalLabel): boolean {
  return nominalLabel === "15" || nominalLabel === "30";
}

function ensurePositiveDuration(plannedDuration: PlannedDuration): void {
  if (!Number.isFinite(plannedDuration.milliseconds)) {
    throw new Error("Session planned duration must be finite.");
  }

  if (plannedDuration.milliseconds <= 0) {
    throw new Error("Session planned duration must be greater than zero.");
  }
}

function getEventTimestampIso(timestampIso?: string): string {
  return timestampIso ?? new Date().toISOString();
}

function createResultId(
  plan: SessionPlan,
  outcome: SessionResult["outcome"],
  startedAtIso: string,
  endedAtIso: string,
): string {
  return [
    plan.kind,
    plan.nominalLabel,
    plan.audio.key,
    outcome,
    startedAtIso,
    endedAtIso,
  ]
    .map(encodeURIComponent)
    .join(":");
}
