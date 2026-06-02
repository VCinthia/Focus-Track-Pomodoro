import { describe, expect, it, vi } from "vitest";
import { LocalAudioController, type AudioElementAdapter } from "./audioController";
import { breakAudio, focusAudioByNominalLabel } from "../session";

function createAudioElement(): AudioElementAdapter {
  return {
    src: "",
    currentTime: 12,
    get paused() {
      return false;
    },
    load: vi.fn(),
    pause: vi.fn(),
    play: vi.fn().mockResolvedValue(undefined),
  };
}

describe("LocalAudioController", () => {
  it("loads and plays the selected local track", async () => {
    const audioElement = createAudioElement();
    const controller = new LocalAudioController(audioElement);

    await controller.play(focusAudioByNominalLabel["15"]);

    expect(audioElement.src).toBe(
      "/pomodoro-session-audios/15 minutes session.mp3",
    );
    expect(audioElement.currentTime).toBe(0);
    expect(audioElement.load).toHaveBeenCalledOnce();
    expect(audioElement.play).toHaveBeenCalledOnce();
    expect(controller.getSnapshot()).toEqual({
      trackKey: "focus-15",
      playback: "playing",
    });
  });

  it("pauses without resetting the active track", async () => {
    const audioElement = createAudioElement();
    const controller = new LocalAudioController(audioElement);

    await controller.play(focusAudioByNominalLabel["30"]);
    audioElement.currentTime = 42;
    controller.pause();

    expect(audioElement.pause).toHaveBeenCalled();
    expect(audioElement.currentTime).toBe(42);
    expect(controller.getSnapshot()).toEqual({
      trackKey: "focus-30",
      playback: "paused",
    });
  });

  it("switches from focus to break audio", async () => {
    const audioElement = createAudioElement();
    const controller = new LocalAudioController(audioElement);

    await controller.play(focusAudioByNominalLabel["15"]);
    await controller.play(breakAudio);

    expect(audioElement.src).toBe(
      "/pomodoro-session-audios/5 minutes rest session.mp3",
    );
    expect(audioElement.load).toHaveBeenCalledTimes(2);
    expect(controller.getSnapshot()).toEqual({
      trackKey: "break-5",
      playback: "playing",
    });
  });

  it("does not replay an already playing track", async () => {
    const audioElement = createAudioElement();
    const controller = new LocalAudioController(audioElement);

    await controller.play(focusAudioByNominalLabel["15"]);
    await controller.play(focusAudioByNominalLabel["15"]);

    expect(audioElement.load).toHaveBeenCalledOnce();
    expect(audioElement.play).toHaveBeenCalledOnce();
    expect(controller.getSnapshot()).toEqual({
      trackKey: "focus-15",
      playback: "playing",
    });
  });

  it("stops and resets audio state", async () => {
    const audioElement = createAudioElement();
    const controller = new LocalAudioController(audioElement);

    await controller.play(focusAudioByNominalLabel["45"]);
    audioElement.currentTime = 25;
    controller.stop();

    expect(audioElement.pause).toHaveBeenCalled();
    expect(audioElement.currentTime).toBe(0);
    expect(controller.getSnapshot()).toEqual({
      trackKey: null,
      playback: "idle",
    });
  });
});
