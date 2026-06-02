import type { LocalAudioAsset } from "../session";

export interface AudioElementAdapter {
  src: string;
  currentTime: number;
  readonly paused: boolean;
  load: () => void;
  pause: () => void;
  play: () => Promise<void>;
}

export type AudioPlaybackStatus = "idle" | "playing" | "paused";

export interface AudioControllerSnapshot {
  readonly trackKey: string | null;
  readonly playback: AudioPlaybackStatus;
}

export class LocalAudioController {
  private activeTrack: LocalAudioAsset | null = null;
  private playback: AudioPlaybackStatus = "idle";

  constructor(private readonly audioElement: AudioElementAdapter) {}

  getSnapshot(): AudioControllerSnapshot {
    return {
      trackKey: this.activeTrack?.key ?? null,
      playback: this.playback,
    };
  }

  async play(track: LocalAudioAsset): Promise<void> {
    const isSameTrack = this.activeTrack?.key === track.key;
    this.loadTrack(track);

    if (
      isSameTrack &&
      this.playback === "playing" &&
      !this.audioElement.paused
    ) {
      return;
    }

    await this.audioElement.play();
    this.playback = "playing";
  }

  pause(): void {
    if (!this.activeTrack) {
      return;
    }

    this.audioElement.pause();
    this.playback = "paused";
  }

  stop(): void {
    this.audioElement.pause();
    this.audioElement.currentTime = 0;
    this.activeTrack = null;
    this.playback = "idle";
  }

  private loadTrack(track: LocalAudioAsset): void {
    if (this.activeTrack?.key === track.key) {
      return;
    }

    this.audioElement.pause();
    this.audioElement.src = track.sourceUrl;
    this.audioElement.currentTime = 0;
    this.audioElement.load();
    this.activeTrack = track;
    this.playback = "paused";
  }
}
