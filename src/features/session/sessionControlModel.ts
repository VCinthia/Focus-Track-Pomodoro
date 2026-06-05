import {
  focusNominalLabels,
  type FocusNominalLabel,
  type SessionState,
} from "../../domain/session";

type ActiveSessionState = Extract<SessionState, { status: "focus" | "break" }>;

export interface ActiveSessionControlModel {
  readonly primaryPlaybackLabel: "Pause" | "Resume";
  readonly completeLabel: "Complete";
  readonly stopLabel: "Stop";
  readonly backLabel: "Back";
  readonly showNext: boolean;
  readonly nextLabel: "Next";
}

export function getFocusDurationOptions(): readonly FocusNominalLabel[] {
  return focusNominalLabels;
}

export function canFinalizeSessionFromState(
  sessionState: SessionState,
): boolean {
  return (
    sessionState.status === "transition" ||
    sessionState.status === "focus" ||
    sessionState.status === "break"
  );
}

export function getActiveSessionControlModel(
  sessionState: ActiveSessionState,
): ActiveSessionControlModel {
  return {
    primaryPlaybackLabel:
      sessionState.playback === "paused" ? "Resume" : "Pause",
    completeLabel: "Complete",
    stopLabel: "Stop",
    backLabel: "Back",
    showNext: sessionState.status === "break",
    nextLabel: "Next",
  };
}
