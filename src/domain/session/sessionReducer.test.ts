import { describe, expect, it } from "vitest";
import {
  initialSessionState,
  sessionReducer,
} from "./sessionReducer";
import {
  breakAudio,
  breakSessionPlan,
  createFocusSessionPlan,
  focusAudioByNominalLabel,
  type FocusNominalLabel,
  type PlannedDuration,
} from "./sessionTypes";

const durationFromAudio = (milliseconds: number): PlannedDuration => ({
  milliseconds,
  source: "test-fixture",
});

function startFocus(label: FocusNominalLabel, durationMs: number) {
  const plan = createFocusSessionPlan(label, durationFromAudio(durationMs));
  const transition = sessionReducer(
    { status: "select" },
    { type: "START_FOCUS", plan },
  );

  return sessionReducer(transition, { type: "TRANSITION_DONE" });
}

describe("sessionReducer", () => {
  it("moves from starting to selector when the app starts", () => {
    expect(
      sessionReducer(initialSessionState, { type: "APP_STARTED" }),
    ).toEqual({ status: "select" });
  });

  it("keeps nominal focus label, audio asset, and real planned duration separate", () => {
    const realAudioDuration = durationFromAudio(923_456);
    const plan = createFocusSessionPlan("15", realAudioDuration);

    const transition = sessionReducer(
      { status: "select" },
      { type: "START_FOCUS", plan },
    );
    const focus = sessionReducer(transition, { type: "TRANSITION_DONE" });

    expect(focus).toMatchObject({
      status: "focus",
      plan: {
        nominalLabel: "15",
        audio: focusAudioByNominalLabel["15"],
        plannedDuration: realAudioDuration,
      },
      playback: "playing",
    });
  });

  it.each([
    ["15", 904_321],
    ["30", 1_806_543],
  ] satisfies Array<[FocusNominalLabel, number]>)(
    "prepares a break after %s focus completes",
    (label, durationMs) => {
      const focus = startFocus(label, durationMs);

      const transition = sessionReducer(focus, { type: "FOCUS_COMPLETED" });

      expect(transition).toMatchObject({
        status: "transition",
        next: breakSessionPlan,
        previousFocusResult: {
          kind: "focus",
          nominalLabel: label,
          plannedDuration: durationFromAudio(durationMs),
          outcome: "completed",
          countsAsCompleted: true,
        },
      });

      const breakState = sessionReducer(transition, {
        type: "TRANSITION_DONE",
      });

      expect(breakState).toMatchObject({
        status: "break",
        plan: {
          nominalLabel: "5",
          audio: breakAudio,
          plannedDuration: {
            milliseconds: 350_870,
            source: "verified-plan",
          },
        },
        playback: "playing",
      });
    },
  );

  it("returns to selector after a 45 focus completes", () => {
    const focus = startFocus("45", 2_712_345);

    const next = sessionReducer(focus, { type: "FOCUS_COMPLETED" });

    expect(next).toMatchObject({
      status: "select",
      lastResult: {
        kind: "focus",
        nominalLabel: "45",
        audio: focusAudioByNominalLabel["45"],
        plannedDuration: durationFromAudio(2_712_345),
        outcome: "completed",
        countsAsCompleted: true,
      },
    });
  });

  it("cancels active focus without counting it as completed", () => {
    const focus = startFocus("30", 1_806_543);

    const next = sessionReducer(focus, { type: "CANCEL_SESSION" });

    expect(next).toMatchObject({
      status: "select",
      lastResult: {
        kind: "focus",
        nominalLabel: "30",
        outcome: "interrupted",
        countsAsCompleted: false,
      },
    });
  });

  it("pauses and resumes active sessions without changing their plan", () => {
    const focus = startFocus("15", 923_456);

    const paused = sessionReducer(focus, { type: "PAUSE" });
    const resumed = sessionReducer(paused, { type: "PLAY" });

    expect(paused).toMatchObject({
      status: "focus",
      playback: "paused",
    });
    expect(resumed).toMatchObject({
      status: "focus",
      playback: "playing",
      plan: {
        nominalLabel: "15",
        plannedDuration: durationFromAudio(923_456),
      },
    });
  });

  it("keeps active session state unchanged when the window is minimized", () => {
    const focus = startFocus("15", 923_456);

    const next = sessionReducer(focus, { type: "MINIMIZE_WINDOW" });

    expect(next).toEqual(focus);
  });

  it("marks active session interrupted when the app closes", () => {
    const focus = startFocus("30", 1_806_543);

    const next = sessionReducer(focus, { type: "CLOSE_APP" });
    const repeatedClose = sessionReducer(next, { type: "CLOSE_APP" });

    expect(next).toMatchObject({
      status: "exit",
      lastResult: {
        kind: "focus",
        nominalLabel: "30",
        outcome: "interrupted",
        countsAsCompleted: false,
      },
    });
    expect(repeatedClose).toEqual(next);
  });

  it("skips break without counting the break as completed", () => {
    const focus = startFocus("15", 904_321);
    const transition = sessionReducer(focus, { type: "FOCUS_COMPLETED" });
    const breakState = sessionReducer(transition, { type: "TRANSITION_DONE" });

    const next = sessionReducer(breakState, { type: "SKIP_BREAK" });

    expect(next).toMatchObject({
      status: "select",
      lastResult: {
        kind: "break",
        nominalLabel: "5",
        outcome: "skipped",
        countsAsCompleted: false,
      },
    });
  });
});
