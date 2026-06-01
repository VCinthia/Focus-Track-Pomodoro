import { useEffect, useMemo, useState } from "react";
import type { SessionState } from "../../domain/session";
import {
  createTimer,
  getTimerSnapshot,
  pauseTimer,
  resumeTimer,
  type TimerSnapshot,
  type TimerState,
} from "../../domain/timer";

export function useSessionTimer(
  sessionState: SessionState,
): TimerSnapshot | null {
  const [timer, setTimer] = useState<TimerState | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const activeTimerKey = getActiveTimerKey(sessionState);
  const activePlayback = getActivePlayback(sessionState);
  const activeDurationMs = getActiveDurationMs(sessionState);

  useEffect(() => {
    if (activeTimerKey === null || activeDurationMs === null) {
      setTimer(null);
      return;
    }

    const startedAtMs = Date.now();
    setNowMs(startedAtMs);
    setTimer(
      createTimer({
        sessionDurationMs: activeDurationMs,
        startedAtMs,
      }),
    );
  }, [activeDurationMs, activeTimerKey]);

  useEffect(() => {
    if (!activePlayback) {
      return;
    }

    const timestampMs = Date.now();
    setNowMs(timestampMs);
    setTimer((currentTimer) => {
      if (!currentTimer) {
        return currentTimer;
      }

      return activePlayback === "paused"
        ? pauseTimer(currentTimer, timestampMs)
        : resumeTimer(currentTimer, timestampMs);
    });
  }, [activePlayback]);

  useEffect(() => {
    if (!timer || timer.playback === "paused") {
      return;
    }

    const intervalId = window.setInterval(() => {
      setNowMs(Date.now());
    }, 250);

    return () => window.clearInterval(intervalId);
  }, [timer]);

  return useMemo(
    () => (timer ? getTimerSnapshot(timer, nowMs) : null),
    [nowMs, timer],
  );
}

function getActiveTimerKey(sessionState: SessionState): string | null {
  if (!isActiveSession(sessionState)) {
    return null;
  }

  const { plan } = sessionState;
  return [
    sessionState.status,
    plan.kind,
    plan.nominalLabel,
    plan.audio.key,
    plan.plannedDuration.milliseconds,
  ].join(":");
}

function getActivePlayback(sessionState: SessionState) {
  if (!isActiveSession(sessionState)) {
    return null;
  }

  return sessionState.playback;
}

function getActiveDurationMs(sessionState: SessionState): number | null {
  if (!isActiveSession(sessionState)) {
    return null;
  }

  return sessionState.plan.plannedDuration.milliseconds;
}

function isActiveSession(
  sessionState: SessionState,
): sessionState is Extract<SessionState, { status: "focus" | "break" }> {
  return sessionState.status === "focus" || sessionState.status === "break";
}
