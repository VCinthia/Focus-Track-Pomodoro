import {
  type ActiveBreakSessionState,
  type ActiveFocusSessionState,
  breakSessionPlan,
  type FocusNominalLabel,
  focusAudioByNominalLabel,
  type FocusRailPlans,
  type FocusRailPosition,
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
      Object.values(event.railPlans ?? {}).forEach((plan) => {
        ensurePositiveDuration(plan.plannedDuration);
      });
      return {
        status: "transition",
        next: event.plan,
        startedAtIso: getEventTimestampIso(event.timestampIso),
        railPosition: event.plan.nominalLabel,
        railPlans: event.railPlans ?? createFallbackRailPlans(event.plan),
      };

    case "TRANSITION_DONE":
      return completeTransition(state, event.timestampIso);

    case "PAUSE":
      return setPlayback(state, "paused");

    case "PLAY":
      return setPlayback(state, "playing");

    case "TICK":
      return state;

    case "FOCUS_COMPLETED":
      return completeFocus(state, event.timestampIso);

    case "BREAK_COMPLETED":
      return completeBreak(state, event.timestampIso);

    case "NEXT":
      return advanceNext(state, event.timestampIso);

    case "STOP_SESSION":
      return stopSession(state, event.timestampIso);

    case "DISCARD_SESSION":
      return discardSession(state);

    case "FINALIZE_SESSION":
      return finalizeSession(state, event.timestampIso);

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
      railPosition: state.next.nominalLabel,
      railPlans: state.railPlans,
    };
  }

  if (!state.previousFocusResult || state.railPosition === "45") {
    return state;
  }

  return {
    status: "break",
    plan: state.next,
    playback: "playing",
    startedAtIso,
    focusResult: state.previousFocusResult,
    railPosition: state.railPosition,
    railPlans: state.railPlans,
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
      latestResult: result,
      railPosition: state.plan.nominalLabel,
      railPlans: state.railPlans,
    };
  }

  return {
    status: "completed",
    result,
    railPosition: "45",
    railPlans: state.railPlans,
  };
}

function completeBreak(
  state: SessionState,
  timestampIso?: string,
): SessionState {
  if (state.status !== "break") {
    return state;
  }

  const endedAtIso = getEventTimestampIso(timestampIso);
  const result = createResult(
    state.plan,
    "completed",
    state.startedAtIso,
    endedAtIso,
  );

  return {
    status: "transition",
    next: createNextFocusPlan(state),
    startedAtIso: endedAtIso,
    latestResult: result,
    railPosition: nextRailPosition(state.railPosition),
    railPlans: state.railPlans,
  };
}

function advanceNext(
  state: SessionState,
  timestampIso?: string,
): SessionState {
  if (state.status === "break") {
    const endedAtIso = getEventTimestampIso(timestampIso);
    const result = createResult(
      state.plan,
      "skipped",
      state.startedAtIso,
      endedAtIso,
    );

    return {
      status: "transition",
      next: createNextFocusPlan(state),
      startedAtIso: endedAtIso,
      latestResult: result,
      railPosition: nextRailPosition(state.railPosition),
      railPlans: state.railPlans,
    };
  }

  if (state.status === "transition" && state.next.kind === "break") {
    if (state.railPosition === "45") {
      return state;
    }

    return {
      ...state,
      next: createNextFocusPlanFromRailPosition(
        state.railPosition,
        state.railPlans,
      ),
      railPosition: nextRailPosition(state.railPosition),
    };
  }

  return state;
}

function stopSession(
  state: SessionState,
  timestampIso?: string,
): SessionState {
  const endedAtIso = getEventTimestampIso(timestampIso);

  switch (state.status) {
    case "transition":
      return {
        status: "select",
        lastResult:
          state.latestResult ??
          createResult(state.next, "completed", state.startedAtIso, endedAtIso),
      };
    case "focus":
      return {
        status: "select",
        lastResult: createResult(
          state.plan,
          "completed",
          state.startedAtIso,
          endedAtIso,
        ),
      };
    case "break":
      return {
        status: "select",
        lastResult: createResult(
          state.plan,
          "completed",
          state.startedAtIso,
          endedAtIso,
        ),
      };
    default:
      return state;
  }
}

function discardSession(state: SessionState): SessionState {
  switch (state.status) {
    case "transition":
    case "focus":
    case "break":
    case "completed":
      return { status: "select" };
    default:
      return state;
  }
}

function finalizeSession(
  state: SessionState,
  timestampIso?: string,
): SessionState {
  const endedAtIso = getEventTimestampIso(timestampIso);

  switch (state.status) {
    case "transition":
      return {
        status: "exit",
        lastResult:
          state.latestResult ??
          createResult(state.next, "completed", state.startedAtIso, endedAtIso),
      };
    case "focus":
      return {
        status: "exit",
        lastResult: createResult(
          state.plan,
          "completed",
          state.startedAtIso,
          endedAtIso,
        ),
      };
    case "break":
      return {
        status: "exit",
        lastResult: createResult(
          state.plan,
          "completed",
          state.startedAtIso,
          endedAtIso,
        ),
      };
    case "completed":
      return {
        status: "exit",
        lastResult: state.result,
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
        lastResult:
          state.latestResult ??
          createResult(state.next, "interrupted", state.startedAtIso, endedAtIso),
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

function nextRailPosition(
  railPosition: Exclude<FocusRailPosition, "45">,
): Exclude<FocusRailPosition, "15"> {
  return railPosition === "15" ? "30" : "45";
}

function createNextFocusPlan(
  state: ActiveBreakSessionState,
): ActiveFocusSessionState["plan"] {
  return createNextFocusPlanFromRailPosition(
    state.railPosition,
    state.railPlans,
  );
}

function createNextFocusPlanFromRailPosition(
  railPosition: Exclude<FocusRailPosition, "45">,
  railPlans?: FocusRailPlans,
): ActiveFocusSessionState["plan"] {
  const nextLabel = nextRailPosition(railPosition);

  return railPlans?.[nextLabel] ?? createFocusPlanFromResultLabel(nextLabel);
}

function createFocusPlanFromResultLabel(
  nominalLabel: FocusNominalLabel,
  plannedDuration?: PlannedDuration,
): ActiveFocusSessionState["plan"] {
  return {
    kind: "focus",
    nominalLabel,
    audio: focusAudioByNominalLabel[nominalLabel],
    plannedDuration: plannedDuration ?? {
      milliseconds: nominalLabelToFallbackDurationMs(nominalLabel),
      source: "verified-plan",
    },
  };
}

function nominalLabelToFallbackDurationMs(
  nominalLabel: FocusNominalLabel,
): number {
  return Number(nominalLabel) * 60_000;
}

function createFallbackRailPlans(
  selectedPlan: ActiveFocusSessionState["plan"],
): FocusRailPlans {
  return {
    "15":
      selectedPlan.nominalLabel === "15"
        ? selectedPlan
        : createFocusPlanFromResultLabel("15"),
    "30":
      selectedPlan.nominalLabel === "30"
        ? selectedPlan
        : createFocusPlanFromResultLabel("30"),
    "45":
      selectedPlan.nominalLabel === "45"
        ? selectedPlan
        : createFocusPlanFromResultLabel("45"),
  };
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
