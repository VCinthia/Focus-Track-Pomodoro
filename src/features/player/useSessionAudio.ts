import { useCallback, useEffect, useRef } from "react";
import { LocalAudioController } from "../../domain/audio";
import {
  interludeAudio,
  type LocalAudioAsset,
  type SessionState,
} from "../../domain/session";

export interface SessionAudioControls {
  readonly play: (track: LocalAudioAsset, errorMessage?: string) => void;
  readonly pause: () => void;
  readonly stop: () => void;
}

export function useSessionAudio(
  sessionState: SessionState,
): SessionAudioControls {
  const controllerRef = useRef<LocalAudioController | null>(null);

  const ensureController = useCallback(() => {
    if (!controllerRef.current && typeof Audio !== "undefined") {
      controllerRef.current = new LocalAudioController(new Audio());
    }

    return controllerRef.current;
  }, []);

  const play = useCallback(
    (
      track: LocalAudioAsset,
      errorMessage = "Failed to play session audio.",
    ) => {
      const controller = ensureController();
      if (!controller) {
        return;
      }

      void controller.play(track).catch((error) => {
        console.error(errorMessage, error);
      });
    },
    [ensureController],
  );

  const pause = useCallback(() => {
    controllerRef.current?.pause();
  }, []);

  const stop = useCallback(() => {
    controllerRef.current?.stop();
  }, []);

  useEffect(() => {
    ensureController();

    return () => {
      controllerRef.current?.stop();
      controllerRef.current = null;
    };
  }, [ensureController]);

  useEffect(() => {
    const controller = controllerRef.current;
    if (!controller) {
      return;
    }

    const track = getSessionAudioTrack(sessionState);
    if (!track) {
      stop();
      return;
    }

    if (sessionState.status === "focus" || sessionState.status === "break") {
      if (sessionState.playback === "paused") {
        pause();
        return;
      }

      play(track, "Failed to play active session audio.");
      return;
    }

    play(track, "Failed to play transition audio.");
  }, [pause, play, sessionState, stop]);

  return { play, pause, stop };
}

function getSessionAudioTrack(
  sessionState: SessionState,
): LocalAudioAsset | null {
  if (sessionState.status === "transition") {
    return interludeAudio;
  }

  if (sessionState.status === "focus" || sessionState.status === "break") {
    return sessionState.plan.audio;
  }

  return null;
}
