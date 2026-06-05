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
  getActiveSessionControlModel,
  getFocusDurationOptions,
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

  it("switches the primary playback control between pause and resume", () => {
    expect(getActiveSessionControlModel(createFocusState("playing"))).toEqual({
      primaryPlaybackLabel: "Pause",
      completeLabel: "Complete",
      stopLabel: "Stop",
      backLabel: "Back",
      showNext: false,
      nextLabel: "Next",
    });
    expect(
      getActiveSessionControlModel(createFocusState("paused"))
        .primaryPlaybackLabel,
    ).toBe("Resume");
  });

  it("shows skip only for break sessions", () => {
    expect(getActiveSessionControlModel(createFocusState("playing"))).toEqual(
      expect.objectContaining({ showNext: false }),
    );
    expect(
      getActiveSessionControlModel({
        status: "break",
        plan: breakSessionPlan,
        playback: "playing",
        startedAtIso: "2026-06-01T10:15:00.000Z",
        focusResult: createFocusResult(),
        railPosition: "15",
        railPlans,
      }),
    ).toEqual(expect.objectContaining({ showNext: true }));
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
