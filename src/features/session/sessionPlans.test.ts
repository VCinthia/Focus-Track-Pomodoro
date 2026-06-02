import { describe, expect, it } from "vitest";
import {
  focusAudioByNominalLabel,
  focusNominalLabels,
  type FocusNominalLabel,
  type LocalAudioAsset,
  type PlannedDuration,
} from "../../domain/session";
import { createSessionFlowFocusPlan } from "./sessionPlans";

const expectedFallbackDurationByLabel: Record<FocusNominalLabel, number> = {
  "15": 900_000,
  "30": 1_800_000,
  "45": 2_700_000,
};

describe("createSessionFlowFocusPlan", () => {
  it.each(focusNominalLabels)(
    "maps %s minute focus to its local audio and verified fallback",
    async (nominalLabel) => {
      const calls: Array<{
        readonly audio: LocalAudioAsset;
        readonly fallback: PlannedDuration;
      }> = [];

      const plan = await createSessionFlowFocusPlan(
        nominalLabel,
        async (audio, fallback) => {
          calls.push({ audio, fallback });
          return fallback;
        },
      );

      expect(calls).toEqual([
        {
          audio: focusAudioByNominalLabel[nominalLabel],
          fallback: {
            milliseconds: expectedFallbackDurationByLabel[nominalLabel],
            source: "verified-plan",
          },
        },
      ]);
      expect(plan).toEqual({
        kind: "focus",
        nominalLabel,
        audio: focusAudioByNominalLabel[nominalLabel],
        plannedDuration: calls[0]?.fallback,
      });
    },
  );

  it("uses resolved audio metadata duration when available", async () => {
    const audioDuration: PlannedDuration = {
      milliseconds: 901_234,
      source: "audio-metadata",
    };

    const plan = await createSessionFlowFocusPlan("15", async () => audioDuration);

    expect(plan.plannedDuration).toBe(audioDuration);
  });
});
