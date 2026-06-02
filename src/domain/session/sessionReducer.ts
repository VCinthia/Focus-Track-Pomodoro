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
      };

    case "TRANSITION_DONE":
      return completeTransition(state);

    case "PAUSE":
      return setPlayback(state, "paused");

    case "PLAY":
      return setPlayback(state, "playing");

    case "TICK":
    case "MINIMIZE_WINDOW":
      return state;

    case "FOCUS_COMPLETED":
      return completeFocus(state);

    case "BREAK_COMPLETED":
      return completeBreak(state);

    case "SKIP_BREAK":
      return skipBreak(state);

    case "CANCEL_SESSION":
      return cancelSession(state);

    case "CLOSE_APP":
      return closeApp(state);
  }
}

function completeTransition(state: SessionState): SessionState {
  if (state.status !== "transition") {
    return state;
  }

  if (state.next.kind === "focus") {
    return {
      status: "focus",
      plan: state.next,
      playback: "playing",
    };
  }

  if (!state.previousFocusResult) {
    return state;
  }

  return {
    status: "break",
    plan: state.next,
    playback: "playing",
    focusResult: state.previousFocusResult,
  };
}

function completeFocus(state: SessionState): SessionState {
  if (state.status !== "focus") {
    return state;
  }

  const result = createResult(state.plan, "completed");

  if (shouldPrepareBreak(state.plan.nominalLabel)) {
    return {
      status: "transition",
      next: breakSessionPlan,
      previousFocusResult: result,
    };
  }

  return {
    status: "select",
    lastResult: result,
  };
}

function completeBreak(state: SessionState): SessionState {
  if (state.status !== "break") {
    return state;
  }

  return {
    status: "select",
    lastResult: createResult(state.plan, "completed"),
  };
}

function skipBreak(state: SessionState): SessionState {
  if (state.status !== "break") {
    return state;
  }

  return {
    status: "select",
    lastResult: createResult(state.plan, "skipped"),
  };
}

function cancelSession(state: SessionState): SessionState {
  switch (state.status) {
    case "transition":
      return {
        status: "select",
        lastResult: createResult(state.next, "interrupted"),
      };
    case "focus":
      return {
        status: "select",
        lastResult: createResult(state.plan, "interrupted"),
      };
    case "break":
      return {
        status: "select",
        lastResult: createResult(state.plan, "interrupted"),
      };
    default:
      return state;
  }
}

function closeApp(state: SessionState): SessionState {
  switch (state.status) {
    case "transition":
      return {
        status: "exit",
        lastResult: createResult(state.next, "interrupted"),
      };
    case "focus":
      return {
        status: "exit",
        lastResult: createResult(state.plan, "interrupted"),
      };
    case "break":
      return {
        status: "exit",
        lastResult: createResult(state.plan, "interrupted"),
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
): SessionResult {
  return {
    kind: plan.kind,
    nominalLabel: plan.nominalLabel,
    audio: plan.audio,
    plannedDuration: plan.plannedDuration,
    outcome,
    countsAsCompleted: outcome === "completed",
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
