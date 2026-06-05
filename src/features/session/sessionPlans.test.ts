import { describe, expect, it } from "vitest";
import {
  focusAudioByNominalLabel,
  focusNominalLabels,
  type FocusNominalLabel,
  type LocalAudioAsset,
  type PlannedDuration,
} from "../../domain/session";
import {
  createSessionFlowFocusPlan,
  createSessionFlowRailPlans,
} from "./sessionPlans";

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

  it("creates resolved plans for the complete P8 focus rail", async () => {
    const railPlans = await createSessionFlowRailPlans(async (audio) => ({
      milliseconds:
        audio.key === "focus-15"
          ? 901_234
          : audio.key === "focus-30"
            ? 1_801_234
            : 2_701_234,
      source: "audio-metadata",
    }));

    expect(railPlans).toEqual({
      "15": {
        kind: "focus",
        nominalLabel: "15",
        audio: focusAudioByNominalLabel["15"],
        plannedDuration: {
          milliseconds: 901_234,
          source: "audio-metadata",
        },
      },
      "30": {
        kind: "focus",
        nominalLabel: "30",
        audio: focusAudioByNominalLabel["30"],
        plannedDuration: {
          milliseconds: 1_801_234,
          source: "audio-metadata",
        },
      },
      "45": {
        kind: "focus",
        nominalLabel: "45",
        audio: focusAudioByNominalLabel["45"],
        plannedDuration: {
          milliseconds: 2_701_234,
          source: "audio-metadata",
        },
      },
    });
  });
});
