import {
  createFocusSessionPlan,
  type FocusNominalLabel,
  type FocusRailPlans,
  focusNominalLabels,
  type PlannedDuration,
  focusAudioByNominalLabel,
  type LocalAudioAsset,
} from "../../domain/session";
import { resolveAudioDuration } from "../../domain/audio";

type ResolveAudioDuration = (
  audio: LocalAudioAsset,
  fallback: PlannedDuration,
) => Promise<PlannedDuration>;

const focusPlannedDurationByNominalLabel: Record<
  FocusNominalLabel,
  PlannedDuration
> = {
  "15": {
    milliseconds: 900_000,
    source: "verified-plan",
  },
  "30": {
    milliseconds: 1_800_000,
    source: "verified-plan",
  },
  "45": {
    milliseconds: 2_700_000,
    source: "verified-plan",
  },
};

export async function createSessionFlowFocusPlan(
  nominalLabel: FocusNominalLabel,
  resolveDuration: ResolveAudioDuration = resolveAudioDuration,
) {
  const fallbackDuration = focusPlannedDurationByNominalLabel[nominalLabel];
  const plannedDuration = await resolveDuration(
    focusAudioByNominalLabel[nominalLabel],
    fallbackDuration,
  );

  return createFocusSessionPlan(
    nominalLabel,
    plannedDuration,
  );
}

export async function createSessionFlowRailPlans(
  resolveDuration: ResolveAudioDuration = resolveAudioDuration,
): Promise<FocusRailPlans> {
  const plans = await Promise.all(
    focusNominalLabels.map((nominalLabel) =>
      createSessionFlowFocusPlan(nominalLabel, resolveDuration),
    ),
  );

  return {
    "15": plans.find((plan) => plan.nominalLabel === "15")!,
    "30": plans.find((plan) => plan.nominalLabel === "30")!,
    "45": plans.find((plan) => plan.nominalLabel === "45")!,
  };
}
