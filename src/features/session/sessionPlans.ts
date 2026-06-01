import {
  createFocusSessionPlan,
  type FocusNominalLabel,
  type PlannedDuration,
} from "../../domain/session";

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

export function createSessionFlowFocusPlan(nominalLabel: FocusNominalLabel) {
  return createFocusSessionPlan(
    nominalLabel,
    focusPlannedDurationByNominalLabel[nominalLabel],
  );
}
