import { describe, expect, it } from "vitest";
import {
  createTimer,
  formatTimerTime,
  getTimerSnapshot,
  pauseTimer,
  resumeTimer,
} from "./timer";

describe("timer", () => {
  it("derives elapsed, remaining, and progress from timestamps and session duration", () => {
    const timer = createTimer({
      sessionDurationMs: 923_456,
      startedAtMs: 1_000,
    });

    const snapshot = getTimerSnapshot(timer, 241_000);

    expect(snapshot.elapsedMs).toBe(240_000);
    expect(snapshot.remainingMs).toBe(683_456);
    expect(snapshot.progress).toBeCloseTo(240_000 / 923_456);
    expect(snapshot.isComplete).toBe(false);
    expect(snapshot.elapsedText).toBe("04:00");
    expect(snapshot.remainingText).toBe("11:23");
  });

  it("uses the non-exact break duration 00:05:50.87 instead of the nominal label", () => {
    const timer = createTimer({
      sessionDurationMs: 350_870,
      startedAtMs: 10_000,
    });

    const snapshot = getTimerSnapshot(timer, 310_000);

    expect(snapshot.elapsedMs).toBe(300_000);
    expect(snapshot.remainingMs).toBe(50_870);
    expect(snapshot.progress).toBeCloseTo(300_000 / 350_870);
    expect(snapshot.elapsedText).toBe("05:00");
    expect(snapshot.remainingText).toBe("00:51");
    expect(formatTimerTime(350_870)).toBe("05:51");
  });

  it("formats overruns as negative MM:SS", () => {
    const timer = createTimer({
      sessionDurationMs: 350_870,
      startedAtMs: 0,
    });

    const snapshot = getTimerSnapshot(timer, 360_000);

    expect(snapshot.elapsedMs).toBe(360_000);
    expect(snapshot.remainingMs).toBe(-9_130);
    expect(snapshot.progress).toBeCloseTo(360_000 / 350_870);
    expect(snapshot.isComplete).toBe(true);
    expect(snapshot.remainingText).toBe("-00:09");
  });

  it("freezes progress while paused and resumes from accumulated elapsed time", () => {
    const timer = createTimer({
      sessionDurationMs: 20_000,
      startedAtMs: 1_000,
    });
    const paused = pauseTimer(timer, 4_000);
    const stillPaused = getTimerSnapshot(paused, 10_000);
    const resumed = resumeTimer(paused, 11_000);
    const afterResume = getTimerSnapshot(resumed, 16_000);

    expect(stillPaused.elapsedMs).toBe(3_000);
    expect(stillPaused.remainingMs).toBe(17_000);
    expect(stillPaused.progress).toBeCloseTo(3_000 / 20_000);
    expect(afterResume.elapsedMs).toBe(8_000);
    expect(afterResume.remainingMs).toBe(12_000);
    expect(afterResume.progress).toBeCloseTo(8_000 / 20_000);
  });

  it.each([
    [0, "00:00"],
    [65_999, "01:06"],
    [-65_999, "-01:06"],
  ])("formats %i milliseconds as %s", (milliseconds, expected) => {
    expect(formatTimerTime(milliseconds)).toBe(expected);
  });
});
