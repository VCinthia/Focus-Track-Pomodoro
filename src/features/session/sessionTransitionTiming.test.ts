import { describe, expect, it } from "vitest";
import { verifiedInterludeDuration } from "../../domain/session";
import {
  breakTransitionDurationMs,
  completedScreenDurationMs,
  focusTransitionDurationMs,
  startScreenDurationMs,
} from "./sessionTransitionTiming";

describe("session transition timing", () => {
  it("keeps focus transitions aligned with the verified interlude audio", () => {
    expect(focusTransitionDurationMs).toBe(
      verifiedInterludeDuration.milliseconds,
    );
    expect(focusTransitionDurationMs).toBe(7_000);
  });

  it("keeps non-focus screens on their short UI-only delays", () => {
    expect(startScreenDurationMs).toBe(2_000);
    expect(breakTransitionDurationMs).toBe(120);
    expect(completedScreenDurationMs).toBe(3_000);
  });
});
