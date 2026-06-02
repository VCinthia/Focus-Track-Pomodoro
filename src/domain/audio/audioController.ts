import type { LocalAudioAsset } from "../session";

export interface AudioElementAdapter {
  src: string;
  currentTime: number;
  volume: number;
  readonly paused: boolean;
  load: () => void;
  pause: () => void;
  play: () => Promise<void>;
}

export type AudioPlaybackStatus = "idle" | "playing" | "paused";

export const SESSION_AUDIO_FADE_DURATION_MS = 2_000;

const FADE_INTERVAL_MS = 50;
const DEFAULT_VOLUME = 1;

export interface AudioPlaybackOptions {
  readonly fadeIn?: boolean;
  readonly fadeDurationMs?: number;
}

export interface AudioControllerSnapshot {
  readonly trackKey: string | null;
  readonly playback: AudioPlaybackStatus;
}

export class LocalAudioController {
  private activeTrack: LocalAudioAsset | null = null;
  private playback: AudioPlaybackStatus = "idle";
  private fadeIntervalId: ReturnType<typeof setInterval> | null = null;
  private fadeResolve: (() => void) | null = null;
  private fadeToken = 0;

  constructor(private readonly audioElement: AudioElementAdapter) {}

  getSnapshot(): AudioControllerSnapshot {
    return {
      trackKey: this.activeTrack?.key ?? null,
      playback: this.playback,
    };
  }

  async play(
    track: LocalAudioAsset,
    options: AudioPlaybackOptions = {},
  ): Promise<void> {
    const isSameTrack = this.activeTrack?.key === track.key;
    this.loadTrack(track);

    if (
      isSameTrack &&
      this.playback === "playing" &&
      !this.audioElement.paused
    ) {
      this.cancelFade();
      this.audioElement.volume = DEFAULT_VOLUME;
      return;
    }

    this.cancelFade();
    this.audioElement.volume = options.fadeIn ? 0 : DEFAULT_VOLUME;
    await this.audioElement.play();
    this.playback = "playing";

    if (options.fadeIn) {
      this.fadeVolumeTo(
        DEFAULT_VOLUME,
        options.fadeDurationMs ?? SESSION_AUDIO_FADE_DURATION_MS,
      );
    }
  }

  pause(): void {
    if (!this.activeTrack) {
      return;
    }

    this.cancelFade();
    this.audioElement.pause();
    this.playback = "paused";
  }

  stop(): void {
    this.cancelFade();
    this.audioElement.pause();
    this.audioElement.currentTime = 0;
    this.audioElement.volume = DEFAULT_VOLUME;
    this.activeTrack = null;
    this.playback = "idle";
  }

  async stopWithFadeOut(
    fadeDurationMs = SESSION_AUDIO_FADE_DURATION_MS,
  ): Promise<boolean> {
    if (!this.activeTrack) {
      this.stop();
      return true;
    }

    const trackKey = this.activeTrack.key;
    const fade = this.fadeVolumeTo(0, fadeDurationMs);
    await fade.promise;

    if (this.fadeToken !== fade.token || this.activeTrack?.key !== trackKey) {
      return false;
    }

    this.stop();
    return true;
  }

  private loadTrack(track: LocalAudioAsset): void {
    if (this.activeTrack?.key === track.key) {
      return;
    }

    this.audioElement.pause();
    this.audioElement.src = track.sourceUrl;
    this.audioElement.currentTime = 0;
    this.audioElement.volume = DEFAULT_VOLUME;
    this.audioElement.load();
    this.activeTrack = track;
    this.playback = "paused";
  }

  private fadeVolumeTo(
    targetVolume: number,
    fadeDurationMs: number,
  ): { readonly token: number; readonly promise: Promise<void> } {
    this.cancelFade();

    const token = this.fadeToken + 1;
    this.fadeToken = token;
    const normalizedTargetVolume = clampVolume(targetVolume);
    const startVolume = clampVolume(this.audioElement.volume);

    if (fadeDurationMs <= 0 || startVolume === normalizedTargetVolume) {
      this.audioElement.volume = normalizedTargetVolume;
      return { token, promise: Promise.resolve() };
    }

    const steps = Math.max(1, Math.ceil(fadeDurationMs / FADE_INTERVAL_MS));
    let currentStep = 0;

    const promise = new Promise<void>((resolve) => {
      const resolveFade = () => {
        if (this.fadeIntervalId !== null) {
          clearInterval(this.fadeIntervalId);
          this.fadeIntervalId = null;
        }

        if (this.fadeResolve === resolveFade) {
          this.fadeResolve = null;
        }

        resolve();
      };

      this.fadeResolve = resolveFade;
      this.fadeIntervalId = setInterval(() => {
        if (this.fadeToken !== token) {
          resolveFade();
          return;
        }

        currentStep += 1;
        const progress = Math.min(currentStep / steps, 1);
        this.audioElement.volume =
          startVolume + (normalizedTargetVolume - startVolume) * progress;

        if (progress >= 1) {
          resolveFade();
        }
      }, FADE_INTERVAL_MS);
    });

    return { token, promise };
  }

  private cancelFade(): void {
    this.fadeToken += 1;

    if (this.fadeIntervalId !== null) {
      clearInterval(this.fadeIntervalId);
      this.fadeIntervalId = null;
    }

    const resolveFade = this.fadeResolve;
    this.fadeResolve = null;
    resolveFade?.();
  }
}

function clampVolume(volume: number): number {
  if (!Number.isFinite(volume)) {
    return DEFAULT_VOLUME;
  }

  return Math.min(Math.max(volume, 0), DEFAULT_VOLUME);
}
