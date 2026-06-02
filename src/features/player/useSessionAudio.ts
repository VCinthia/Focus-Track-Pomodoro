import { useCallback, useEffect, useRef } from "react";
import { LocalAudioController } from "../../domain/audio";
import {
  interludeAudio,
  type LocalAudioAsset,
  type SessionState,
} from "../../domain/session";

export interface SessionAudioControls {
  readonly play: (
    track: LocalAudioAsset,
    errorMessage?: string,
    options?: { readonly fadeIn?: boolean },
  ) => void;
  readonly pause: () => void;
  readonly stop: () => void;
  readonly stopWithFadeOut: () => Promise<boolean>;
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
      options: { readonly fadeIn?: boolean } = {},
    ) => {
      const controller = ensureController();
      if (!controller) {
        return;
      }

      void controller.play(track, options).catch((error) => {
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

  const stopWithFadeOut = useCallback(async () => {
    return (await controllerRef.current?.stopWithFadeOut()) ?? true;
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
      return;
    }

    if (sessionState.status === "focus" || sessionState.status === "break") {
      if (sessionState.playback === "paused") {
        pause();
      }
    }
  }, [pause, sessionState]);

  return { play, pause, stop, stopWithFadeOut };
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
