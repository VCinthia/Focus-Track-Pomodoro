import { describe, expect, it } from "vitest";
import {
  breakAudio,
  breakSessionPlan,
  createFocusSessionPlan,
  type FocusNominalLabel,
  type PlannedDuration,
  type SessionResult,
  type SessionState,
} from "../session";
import { sessionReducer } from "../session/sessionReducer";
import {
  countCompletedFocusForLocalDate,
  createSessionLogEntry,
  parseSessionLogEntries,
  serializeSessionLogEntries,
} from "./sessionLog";
import { sessionLogFormatVersion } from "./sessionLogTypes";

const testDuration = (milliseconds: number): PlannedDuration => ({
  milliseconds,
  source: "test-fixture",
});

describe("sessionLog", () => {
  it("creates a local entry with nominal label, audio, real planned duration, timestamps, and completion flag", () => {
    const result = completeFocus("45", {
      startedAtIso: "2026-06-01T10:00:00.000Z",
      endedAtIso: "2026-06-01T10:45:00.000Z",
      durationMs: 2_700_000,
    });

    const entry = createSessionLogEntry(result);

    expect(entry).toMatchObject({
      id: result.id,
      version: sessionLogFormatVersion,
      sessionKind: "focus",
      nominalLabel: "45",
      audio: {
        key: "focus-45",
        path: "resources/pomodoro-session-audios/45 minutes session.mp3",
        sourceUrl: "/pomodoro-session-audios/45 minutes session.mp3",
        displayName: "45 minutes session.mp3",
        role: "focus",
      },
      plannedDuration: {
        milliseconds: 2_700_000,
        source: "test-fixture",
      },
      actualDurationMs: 2_700_000,
      outcome: "completed",
      startedAtIso: "2026-06-01T10:00:00.000Z",
      endedAtIso: "2026-06-01T10:45:00.000Z",
      recordedAtIso: "2026-06-01T10:45:00.000Z",
      countsAsCompleted: true,
    });
  });

  it("marks interrupted focus and skipped break entries as not completed", () => {
    const interruptedFocus = closeFocus("30");
    const skippedBreak = skipBreakAfterFocus();

    expect(createSessionLogEntry(interruptedFocus)).toMatchObject({
      sessionKind: "focus",
      nominalLabel: "30",
      outcome: "interrupted",
      countsAsCompleted: false,
    });
    expect(createSessionLogEntry(skippedBreak)).toMatchObject({
      sessionKind: "break",
      nominalLabel: "5",
      audio: {
        key: breakAudio.key,
        sourceUrl: breakAudio.sourceUrl,
      },
      plannedDuration: breakSessionPlan.plannedDuration,
      outcome: "skipped",
      countsAsCompleted: false,
    });
  });

  it("derives the daily completed-focus counter from persisted entries", () => {
    const today = new Date("2026-06-01T12:00:00.000Z");
    const entries = [
      createSessionLogEntry(
        completeFocus("15", {
          startedAtIso: "2026-06-01T10:00:00.000Z",
          endedAtIso: "2026-06-01T10:15:00.000Z",
          durationMs: 900_000,
        }),
      ),
      createSessionLogEntry(closeFocus("30")),
      createSessionLogEntry(skipBreakAfterFocus()),
      createSessionLogEntry(
        completeFocus("45", {
          startedAtIso: "2026-05-31T10:00:00.000Z",
          endedAtIso: "2026-05-31T10:45:00.000Z",
          durationMs: 2_700_000,
        }),
      ),
    ];

    expect(countCompletedFocusForLocalDate(entries, today)).toBe(1);
  });

  it("parses only valid serialized log entries", () => {
    const entry = createSessionLogEntry(
      completeFocus("45", {
        startedAtIso: "2026-06-01T10:00:00.000Z",
        endedAtIso: "2026-06-01T10:45:00.000Z",
        durationMs: 2_700_000,
      }),
    );
    const serialized = JSON.stringify([entry, { id: "bad-entry" }]);

    expect(parseSessionLogEntries(serialized)).toEqual([entry]);
    expect(parseSessionLogEntries("not-json")).toEqual([]);
    expect(parseSessionLogEntries(serializeSessionLogEntries([entry]))).toEqual([
      entry,
    ]);
  });
});

function completeFocus(
  label: FocusNominalLabel,
  input: {
    readonly startedAtIso: string;
    readonly endedAtIso: string;
    readonly durationMs: number;
  },
): SessionResult {
  const plan = createFocusSessionPlan(label, testDuration(input.durationMs));
  const transition = sessionReducer(
    { status: "select" },
    {
      type: "START_FOCUS",
      plan,
      timestampIso: input.startedAtIso,
    },
  );
  const focus = sessionReducer(transition, {
    type: "TRANSITION_DONE",
    timestampIso: input.startedAtIso,
  });
  const next = sessionReducer(focus, {
    type: "FOCUS_COMPLETED",
    timestampIso: input.endedAtIso,
  });

  return extractResult(next);
}

function closeFocus(label: FocusNominalLabel): SessionResult {
  const plan = createFocusSessionPlan(label, testDuration(1_800_000));
  const transition = sessionReducer(
    { status: "select" },
    {
      type: "START_FOCUS",
      plan,
      timestampIso: "2026-06-01T09:00:00.000Z",
    },
  );
  const focus = sessionReducer(transition, {
    type: "TRANSITION_DONE",
    timestampIso: "2026-06-01T09:00:00.000Z",
  });
  const next = sessionReducer(focus, {
    type: "CLOSE_APP",
    timestampIso: "2026-06-01T09:05:00.000Z",
  });

  return extractResult(next);
}

function skipBreakAfterFocus(): SessionResult {
  const focus = startFocus("15", {
    startedAtIso: "2026-06-01T08:00:00.000Z",
    durationMs: 900_000,
  });
  const restTransition = sessionReducer(focus, {
    type: "FOCUS_COMPLETED",
    timestampIso: "2026-06-01T08:15:00.000Z",
  });
  const breakState = sessionReducer(restTransition, {
    type: "TRANSITION_DONE",
    timestampIso: "2026-06-01T08:15:10.000Z",
  });
  const next = sessionReducer(breakState, {
    type: "NEXT",
    timestampIso: "2026-06-01T08:16:00.000Z",
  });

  return extractResult(next);
}

function extractResult(state: SessionState): SessionResult {
  if (state.status === "select" || state.status === "exit") {
    if (!state.lastResult) {
      throw new Error("Expected a session result.");
    }

    return state.lastResult;
  }

  if (state.status === "transition" && state.previousFocusResult) {
    return state.previousFocusResult;
  }

  if (state.status === "transition" && state.latestResult) {
    return state.latestResult;
  }

  if (state.status === "completed") {
    return state.result;
  }

  throw new Error(`Expected a result state, received ${state.status}.`);
}

function startFocus(
  label: FocusNominalLabel,
  input: {
    readonly startedAtIso: string;
    readonly durationMs: number;
  },
): SessionState {
  const plan = createFocusSessionPlan(label, testDuration(input.durationMs));
  const transition = sessionReducer(
    { status: "select" },
    {
      type: "START_FOCUS",
      plan,
      timestampIso: input.startedAtIso,
    },
  );

  return sessionReducer(transition, {
    type: "TRANSITION_DONE",
    timestampIso: input.startedAtIso,
  });
}
