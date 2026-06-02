import type { LocalAudioAsset, PlannedDuration } from "../session";

export type AudioMetadataReader = (audio: LocalAudioAsset) => Promise<number>;

export async function resolveAudioDuration(
  audio: LocalAudioAsset,
  fallback: PlannedDuration,
  readDuration: AudioMetadataReader = readBrowserAudioDuration,
): Promise<PlannedDuration> {
  try {
    const durationMs = await readDuration(audio);
    if (Number.isFinite(durationMs) && durationMs > 0) {
      return {
        milliseconds: Math.round(durationMs),
        source: "audio-metadata",
      };
    }
  } catch {
    return fallback;
  }

  return fallback;
}

function readBrowserAudioDuration(audio: LocalAudioAsset): Promise<number> {
  if (typeof Audio === "undefined") {
    return Promise.reject(new Error("Audio metadata is not available."));
  }

  return new Promise((resolve, reject) => {
    const audioElement = new Audio();
    const timeoutId = window.setTimeout(() => {
      cleanup();
      reject(new Error(`Timed out reading audio metadata for ${audio.key}.`));
    }, 2_000);

    const cleanup = () => {
      window.clearTimeout(timeoutId);
      audioElement.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audioElement.removeEventListener("error", handleError);
    };

    const handleLoadedMetadata = () => {
      cleanup();
      resolve(audioElement.duration * 1_000);
    };

    const handleError = () => {
      cleanup();
      reject(new Error(`Failed to read audio metadata for ${audio.key}.`));
    };

    audioElement.preload = "metadata";
    audioElement.addEventListener("loadedmetadata", handleLoadedMetadata);
    audioElement.addEventListener("error", handleError);
    audioElement.src = audio.sourceUrl;
  });
}
