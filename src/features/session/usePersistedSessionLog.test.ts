import { describe, expect, it } from "vitest";
import {
  createFocusSessionPlan,
  type FocusRailPlans,
  type PlannedDuration,
} from "../../domain/session";
import { sessionReducer } from "../../domain/session/sessionReducer";
import { getPersistableSessionResult } from "./usePersistedSessionLog";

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

describe("getPersistableSessionResult", () => {
  it("does not persist a back-arrow discard result", () => {
    const transition = sessionReducer(
      { status: "select" },
      {
        type: "START_FOCUS",
        plan: railPlans["15"],
        railPlans,
        timestampIso: "2026-06-01T10:00:00.000Z",
      },
    );
    const focus = sessionReducer(transition, {
      type: "TRANSITION_DONE",
      timestampIso: "2026-06-01T10:00:00.000Z",
    });

    const discarded = sessionReducer(focus, {
      type: "DISCARD_SESSION",
      timestampIso: "2026-06-01T10:05:00.000Z",
    });

    expect(discarded).toEqual({ status: "select" });
    expect(getPersistableSessionResult(discarded)).toBeNull();
  });

  it("persists intermediate rail results while transitioning to the next frame", () => {
    const transition = sessionReducer(
      { status: "select" },
      {
        type: "START_FOCUS",
        plan: railPlans["15"],
        railPlans,
        timestampIso: "2026-06-01T10:00:00.000Z",
      },
    );
    const focus = sessionReducer(transition, {
      type: "TRANSITION_DONE",
      timestampIso: "2026-06-01T10:00:00.000Z",
    });
    const restTransition = sessionReducer(focus, {
      type: "FOCUS_COMPLETED",
      timestampIso: "2026-06-01T10:15:00.000Z",
    });

    expect(getPersistableSessionResult(restTransition)).toMatchObject({
      kind: "focus",
      nominalLabel: "15",
      outcome: "completed",
      countsAsCompleted: true,
    });
  });
});
