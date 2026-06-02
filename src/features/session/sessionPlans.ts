import {
  createFocusSessionPlan,
  type FocusNominalLabel,
  type PlannedDuration,
  focusAudioByNominalLabel,
} from "../../domain/session";
import { resolveAudioDuration } from "../../domain/audio";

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
) {
  const fallbackDuration = focusPlannedDurationByNominalLabel[nominalLabel];
  const plannedDuration = await resolveAudioDuration(
    focusAudioByNominalLabel[nominalLabel],
    fallbackDuration,
  );

  return createFocusSessionPlan(
    nominalLabel,
    plannedDuration,
  );
}
