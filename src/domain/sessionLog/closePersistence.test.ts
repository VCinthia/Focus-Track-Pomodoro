import { describe, expect, it } from "vitest";
import {
  createFocusSessionPlan,
  type PlannedDuration,
  type SessionResult,
  type SessionState,
} from "../session";
import { sessionReducer } from "../session/sessionReducer";
import { createSessionLogEntry } from "./sessionLog";

const plannedDuration: PlannedDuration = {
  milliseconds: 1_800_000,
  source: "test-fixture",
};

describe("close session persistence", () => {
  it("creates an interrupted log entry when closing an active focus session", () => {
    const focus = startActiveFocus();
    const closed = sessionReducer(focus, {
      type: "CLOSE_APP",
      timestampIso: "2026-06-01T10:05:00.000Z",
    });
    const entry = createSessionLogEntry(extractLastResult(closed));

    expect(entry).toMatchObject({
      sessionKind: "focus",
      nominalLabel: "30",
      outcome: "interrupted",
      countsAsCompleted: false,
      startedAtIso: "2026-06-01T10:00:00.000Z",
      endedAtIso: "2026-06-01T10:05:00.000Z",
      actualDurationMs: 300_000,
    });
  });

  it("creates an interrupted log entry when closing during transition", () => {
    const plan = createFocusSessionPlan("30", plannedDuration);
    const transition = sessionReducer(
      { status: "select" },
      {
        type: "START_FOCUS",
        plan,
        timestampIso: "2026-06-01T11:00:00.000Z",
      },
    );
    const closed = sessionReducer(transition, {
      type: "CLOSE_APP",
      timestampIso: "2026-06-01T11:00:10.000Z",
    });
    const entry = createSessionLogEntry(extractLastResult(closed));

    expect(entry).toMatchObject({
      sessionKind: "focus",
      nominalLabel: "30",
      outcome: "interrupted",
      countsAsCompleted: false,
      startedAtIso: "2026-06-01T11:00:00.000Z",
      endedAtIso: "2026-06-01T11:00:10.000Z",
      actualDurationMs: 10_000,
    });
  });
});

function startActiveFocus(): SessionState {
  const plan = createFocusSessionPlan("30", plannedDuration);
  const transition = sessionReducer(
    { status: "select" },
    {
      type: "START_FOCUS",
      plan,
      timestampIso: "2026-06-01T10:00:00.000Z",
    },
  );

  return sessionReducer(transition, {
    type: "TRANSITION_DONE",
    timestampIso: "2026-06-01T10:00:00.000Z",
  });
}

function extractLastResult(state: SessionState): SessionResult {
  if ((state.status === "select" || state.status === "exit") && state.lastResult) {
    return state.lastResult;
  }

  throw new Error("Expected a final session result.");
}
