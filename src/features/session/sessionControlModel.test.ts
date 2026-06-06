import { describe, expect, it } from "vitest";
import {
  breakSessionPlan,
  createFocusSessionPlan,
  type FocusRailPlans,
  type PlannedDuration,
  type SessionState,
} from "../../domain/session";
import {
  canFinalizeSessionFromState,
  getFocusDurationOptions,
  shouldShowNextControl,
} from "./sessionControlModel";

const plannedDuration: PlannedDuration = {
  milliseconds: 900_000,
  source: "test-fixture",
};
const railPlans: FocusRailPlans = {
  "15": createFocusSessionPlan("15", plannedDuration),
  "30": createFocusSessionPlan("30", {
    milliseconds: 1_800_000,
    source: "test-fixture",
  }),
  "45": createFocusSessionPlan("45", {
    milliseconds: 2_700_000,
    source: "test-fixture",
  }),
};

describe("session control model", () => {
  it("keeps the selector options fixed to the MVP focus labels", () => {
    expect(getFocusDurationOptions()).toEqual(["15", "30", "45"]);
  });

  it("shows end-session window control only while a session can be finalized", () => {
    const states: Array<[SessionState, boolean]> = [
      [{ status: "starting" }, false],
      [{ status: "select" }, false],
      [
        {
          status: "transition",
          next: createFocusSessionPlan("15", plannedDuration),
          startedAtIso: "2026-06-01T10:00:00.000Z",
          railPosition: "15",
          railPlans,
        },
        true,
      ],
      [createFocusState("playing"), true],
      [
        {
          status: "break",
          plan: breakSessionPlan,
          playback: "playing",
          startedAtIso: "2026-06-01T10:15:00.000Z",
          focusResult: createFocusResult(),
          railPosition: "15",
          railPlans,
        },
        true,
      ],
      [{ status: "exit" }, false],
    ];

    expect(states.map(([state]) => canFinalizeSessionFromState(state))).toEqual(
      states.map(([, expected]) => expected),
    );
  });

  it("shows skip only for break sessions", () => {
    expect(shouldShowNextControl(createFocusState("playing"))).toBe(false);
    expect(
      shouldShowNextControl({
        status: "break",
        plan: breakSessionPlan,
        playback: "playing",
        startedAtIso: "2026-06-01T10:15:00.000Z",
        focusResult: createFocusResult(),
        railPosition: "15",
        railPlans,
      }),
    ).toBe(true);
  });
});

function createFocusState(
  playback: "playing" | "paused",
): Extract<SessionState, { status: "focus" }> {
  return {
    status: "focus",
    plan: createFocusSessionPlan("15", plannedDuration),
    playback,
    startedAtIso: "2026-06-01T10:00:00.000Z",
    railPosition: "15",
    railPlans,
  };
}

function createFocusResult(): Extract<
  SessionState,
  { status: "break" }
>["focusResult"] {
  return {
    id: "focus-15-result",
    kind: "focus",
    nominalLabel: "15",
    audio: createFocusSessionPlan("15", plannedDuration).audio,
    plannedDuration,
    outcome: "completed",
    startedAtIso: "2026-06-01T10:00:00.000Z",
    endedAtIso: "2026-06-01T10:15:00.000Z",
    countsAsCompleted: true,
  };
}
