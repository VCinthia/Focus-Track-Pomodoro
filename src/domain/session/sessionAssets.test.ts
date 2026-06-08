import { describe, expect, it } from "vitest";
import {
  breakAudio,
  breakSessionPlan,
  focusAudioByNominalLabel,
  focusNominalLabels,
  interludeAudio,
  verifiedInterludeDuration,
  verifiedBreakDuration,
} from "./sessionTypes";

describe("session assets", () => {
  it("exposes exactly the MVP focus options and local audio assets", () => {
    expect(focusNominalLabels).toEqual(["15", "30", "45"]);

    expect(
      focusNominalLabels.map((label) => focusAudioByNominalLabel[label]),
    ).toEqual([
      {
        key: "focus-15",
        path: "resources/pomodoro-session-audios/15 minutes session.mp3",
        sourceUrl: "/pomodoro-session-audios/15 minutes session.mp3",
        displayName: "Lofi Desk Study Beat",
        role: "focus",
      },
      {
        key: "focus-30",
        path: "resources/pomodoro-session-audios/30 minutes session.mp3",
        sourceUrl: "/pomodoro-session-audios/30 minutes session.mp3",
        displayName: "Lofi Desk Study Beat",
        role: "focus",
      },
      {
        key: "focus-45",
        path: "resources/pomodoro-session-audios/45 minutes session.mp3",
        sourceUrl: "/pomodoro-session-audios/45 minutes session.mp3",
        displayName: "Lofi Desk Study Beat",
        role: "focus",
      },
    ]);
  });

  it("uses the verified non-exact five minute rest duration and local transition audio", () => {
    expect(verifiedBreakDuration).toEqual({
      milliseconds: 350_870,
      source: "verified-plan",
    });
    expect(breakSessionPlan).toEqual({
      kind: "break",
      nominalLabel: "5",
      audio: breakAudio,
      plannedDuration: verifiedBreakDuration,
    });
    expect(breakAudio.sourceUrl).toBe(
      "/pomodoro-session-audios/5 minutes rest session.mp3",
    );
    expect(breakAudio.displayName).toBe("Tea Time Lofi");
    expect(interludeAudio).toMatchObject({
      key: "interlude",
      sourceUrl: "/pomodoro-session-audios/interlude session.mp3",
      displayName: "Transition",
      role: "transition",
    });
    expect(verifiedInterludeDuration).toEqual({
      milliseconds: 7_000,
      source: "verified-plan",
    });
  });
});
