import { describe, expect, it } from "vitest";
import { initialSessionState, sessionReducer } from "./sessionReducer";
import {
  breakAudio,
  breakSessionPlan,
  createFocusSessionPlan,
  focusAudioByNominalLabel,
  type FocusNominalLabel,
  type FocusRailPlans,
  type PlannedDuration,
  type SessionState,
} from "./sessionTypes";

const durationFromAudio = (milliseconds: number): PlannedDuration => ({
  milliseconds,
  source: "test-fixture",
});

const railPlans: FocusRailPlans = {
  "15": createFocusSessionPlan("15", durationFromAudio(904_321)),
  "30": createFocusSessionPlan("30", durationFromAudio(1_806_543)),
  "45": createFocusSessionPlan("45", durationFromAudio(2_712_345)),
};

describe("sessionReducer", () => {
  it("moves from starting to selector when the app starts", () => {
    expect(sessionReducer(initialSessionState, { type: "APP_STARTED" })).toEqual(
      { status: "select" },
    );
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
      railPosition: "15",
    });
  });

  it("runs the normal P8 route from 15 through both rests and completes after 45", () => {
    const focus15 = startFocus("15");
    const restAfter15Transition = sessionReducer(focus15, {
      type: "FOCUS_COMPLETED",
    });

    expect(restAfter15Transition).toMatchObject({
      status: "transition",
      next: breakSessionPlan,
      previousFocusResult: {
        kind: "focus",
        nominalLabel: "15",
        outcome: "completed",
        countsAsCompleted: true,
      },
      latestResult: {
        kind: "focus",
        nominalLabel: "15",
      },
      railPosition: "15",
    });

    const restAfter15 = sessionReducer(restAfter15Transition, {
      type: "TRANSITION_DONE",
    });

    expect(restAfter15).toMatchObject({
      status: "break",
      plan: {
        nominalLabel: "5",
        audio: breakAudio,
        plannedDuration: {
          milliseconds: 350_870,
          source: "verified-plan",
        },
      },
      focusResult: {
        nominalLabel: "15",
      },
      railPosition: "15",
    });

    const focus30Transition = sessionReducer(restAfter15, {
      type: "BREAK_COMPLETED",
    });

    expect(focus30Transition).toMatchObject({
      status: "transition",
      next: {
        kind: "focus",
        nominalLabel: "30",
        plannedDuration: durationFromAudio(1_806_543),
      },
      latestResult: {
        kind: "break",
        nominalLabel: "5",
        outcome: "completed",
        countsAsCompleted: false,
      },
      railPosition: "30",
    });

    const focus30 = sessionReducer(focus30Transition, {
      type: "TRANSITION_DONE",
    });
    const restAfter30Transition = sessionReducer(focus30, {
      type: "FOCUS_COMPLETED",
    });
    const restAfter30 = sessionReducer(restAfter30Transition, {
      type: "TRANSITION_DONE",
    });

    expect(restAfter30).toMatchObject({
      status: "break",
      focusResult: {
        nominalLabel: "30",
      },
      railPosition: "30",
    });

    const focus45Transition = sessionReducer(restAfter30, {
      type: "BREAK_COMPLETED",
    });
    const focus45 = sessionReducer(focus45Transition, {
      type: "TRANSITION_DONE",
    });
    const completed = sessionReducer(focus45, { type: "FOCUS_COMPLETED" });

    expect(focus45).toMatchObject({
      status: "focus",
      plan: {
        nominalLabel: "45",
        plannedDuration: durationFromAudio(2_712_345),
      },
      railPosition: "45",
    });
    expect(completed).toMatchObject({
      status: "completed",
      result: {
        kind: "focus",
        nominalLabel: "45",
        outcome: "completed",
        countsAsCompleted: true,
      },
      railPosition: "45",
    });
  });

  it("starts the P8 route at 30 and advances to 45 after one contextual rest", () => {
    const focus30 = startFocus("30");
    const restTransition = sessionReducer(focus30, {
      type: "FOCUS_COMPLETED",
    });
    const rest = sessionReducer(restTransition, { type: "TRANSITION_DONE" });
    const focus45Transition = sessionReducer(rest, {
      type: "BREAK_COMPLETED",
    });

    expect(rest).toMatchObject({
      status: "break",
      focusResult: {
        nominalLabel: "30",
      },
      railPosition: "30",
    });
    expect(focus45Transition).toMatchObject({
      status: "transition",
      next: {
        kind: "focus",
        nominalLabel: "45",
      },
      railPosition: "45",
    });
  });

  it("starts the P8 route at 45 and completes without rest", () => {
    const focus45 = startFocus("45");

    const completed = sessionReducer(focus45, { type: "FOCUS_COMPLETED" });

    expect(completed).toMatchObject({
      status: "completed",
      result: {
        kind: "focus",
        nominalLabel: "45",
        outcome: "completed",
        countsAsCompleted: true,
      },
      railPosition: "45",
    });
  });

  it("finalizes the current focus as completed and exits through goodbye", () => {
    const focus = startFocus("30");

    const next = sessionReducer(focus, {
      type: "FINALIZE_SESSION",
      timestampIso: "2026-06-01T10:05:00.000Z",
    });

    expect(next).toMatchObject({
      status: "exit",
      lastResult: {
        kind: "focus",
        nominalLabel: "30",
        outcome: "completed",
        countsAsCompleted: true,
      },
    });
  });

  it("stops the current focus as completed and returns to selector", () => {
    const focus = startFocus("30");

    const next = sessionReducer(focus, {
      type: "STOP_SESSION",
      timestampIso: "2026-06-01T10:05:00.000Z",
    });

    expect(next).toMatchObject({
      status: "select",
      lastResult: {
        kind: "focus",
        nominalLabel: "30",
        outcome: "completed",
        countsAsCompleted: true,
      },
    });
  });

  it("discards the current focus and returns to selector without a result", () => {
    const focus = startFocus("30");

    const next = sessionReducer(focus, {
      type: "DISCARD_SESSION",
      timestampIso: "2026-06-01T10:05:00.000Z",
    });

    expect(next).toEqual({ status: "select" });
  });

  it("next advances from rest to the next focus transition without parking in rest", () => {
    const focus = startFocus("15");
    const restTransition = sessionReducer(focus, { type: "FOCUS_COMPLETED" });
    const rest = sessionReducer(restTransition, { type: "TRANSITION_DONE" });

    const next = sessionReducer(rest, {
      type: "NEXT",
      timestampIso: "2026-06-01T10:16:00.000Z",
    });

    expect(next).toMatchObject({
      status: "transition",
      next: {
        kind: "focus",
        nominalLabel: "30",
      },
      latestResult: {
        kind: "break",
        outcome: "skipped",
        countsAsCompleted: false,
      },
      railPosition: "30",
    });
  });

  it("pauses and resumes active sessions without changing their plan", () => {
    const focus = startFocus("15");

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
        plannedDuration: durationFromAudio(904_321),
      },
    });
  });

  it("marks active session interrupted when the app closes", () => {
    const focus = startFocus("30");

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
});

function startFocus(label: FocusNominalLabel): SessionState {
  const transition = sessionReducer(
    { status: "select" },
    { type: "START_FOCUS", plan: railPlans[label], railPlans },
  );

  return sessionReducer(transition, { type: "TRANSITION_DONE" });
}
