export type TimerPlayback = "running" | "paused";

export interface TimerState {
  readonly sessionDurationMs: number;
  readonly playback: TimerPlayback;
  readonly segmentStartedAtMs: number;
  readonly accumulatedElapsedMs: number;
}

export interface TimerSnapshot {
  readonly elapsedMs: number;
  readonly remainingMs: number;
  readonly progress: number;
  readonly isComplete: boolean;
  readonly elapsedText: string;
  readonly remainingText: string;
}

export interface CreateTimerInput {
  readonly sessionDurationMs: number;
  readonly startedAtMs: number;
}

export function createTimer({
  sessionDurationMs,
  startedAtMs,
}: CreateTimerInput): TimerState {
  ensurePositiveDuration(sessionDurationMs);

  return {
    sessionDurationMs,
    playback: "running",
    segmentStartedAtMs: startedAtMs,
    accumulatedElapsedMs: 0,
  };
}

export function pauseTimer(timer: TimerState, pausedAtMs: number): TimerState {
  if (timer.playback === "paused") {
    return timer;
  }

  return {
    ...timer,
    playback: "paused",
    segmentStartedAtMs: pausedAtMs,
    accumulatedElapsedMs: calculateElapsedMs(timer, pausedAtMs),
  };
}

export function resumeTimer(timer: TimerState, resumedAtMs: number): TimerState {
  if (timer.playback === "running") {
    return timer;
  }

  return {
    ...timer,
    playback: "running",
    segmentStartedAtMs: resumedAtMs,
  };
}

export function getTimerSnapshot(
  timer: TimerState,
  timestampMs: number,
): TimerSnapshot {
  const elapsedMs = calculateElapsedMs(timer, timestampMs);
  const remainingMs = timer.sessionDurationMs - elapsedMs;

  return {
    elapsedMs,
    remainingMs,
    progress: elapsedMs / timer.sessionDurationMs,
    isComplete: elapsedMs >= timer.sessionDurationMs,
    elapsedText: formatTimerTime(elapsedMs),
    remainingText: formatTimerTime(remainingMs),
  };
}

export function formatTimerTime(milliseconds: number): string {
  const sign = milliseconds < 0 ? "-" : "";
  const totalSeconds = Math.round(Math.abs(milliseconds) / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${sign}${minutes.toString().padStart(2, "0")}:${seconds
    .toString()
    .padStart(2, "0")}`;
}

function calculateElapsedMs(timer: TimerState, timestampMs: number): number {
  if (timer.playback === "paused") {
    return timer.accumulatedElapsedMs;
  }

  const activeSegmentElapsedMs = Math.max(
    0,
    timestampMs - timer.segmentStartedAtMs,
  );

  return timer.accumulatedElapsedMs + activeSegmentElapsedMs;
}

function ensurePositiveDuration(sessionDurationMs: number): void {
  if (!Number.isFinite(sessionDurationMs)) {
    throw new Error("Timer session duration must be finite.");
  }

  if (sessionDurationMs <= 0) {
    throw new Error("Timer session duration must be greater than zero.");
  }
}
