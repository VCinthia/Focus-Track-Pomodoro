import { describe, expect, it } from "vitest";
import { resolveAudioDuration } from "./audioMetadata";
import { focusAudioByNominalLabel, type PlannedDuration } from "../session";

const fallback: PlannedDuration = {
  milliseconds: 900_000,
  source: "verified-plan",
};

describe("resolveAudioDuration", () => {
  it("uses finite metadata duration when available", async () => {
    const duration = await resolveAudioDuration(
      focusAudioByNominalLabel["15"],
      fallback,
      async () => 900_238.4,
    );

    expect(duration).toEqual({
      milliseconds: 900_238,
      source: "audio-metadata",
    });
  });

  it("falls back when metadata cannot be read", async () => {
    const duration = await resolveAudioDuration(
      focusAudioByNominalLabel["15"],
      fallback,
      async () => {
        throw new Error("metadata error");
      },
    );

    expect(duration).toBe(fallback);
  });
});
