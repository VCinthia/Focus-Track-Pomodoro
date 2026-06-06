import {
  focusNominalLabels,
  type FocusNominalLabel,
  type SessionState,
} from "../../domain/session";

type ActiveSessionState = Extract<SessionState, { status: "focus" | "break" }>;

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

export function shouldShowNextControl(
  sessionState: ActiveSessionState,
): boolean {
  return sessionState.status === "break";
}
