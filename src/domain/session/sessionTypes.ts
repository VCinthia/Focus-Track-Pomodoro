export const focusNominalLabels = ["15", "30", "45"] as const;

export type FocusNominalLabel = (typeof focusNominalLabels)[number];
export type BreakNominalLabel = "5";
export type SessionNominalLabel = FocusNominalLabel | BreakNominalLabel;

export type SessionStatus =
  | "starting"
  | "select"
  | "transition"
  | "focus"
  | "break"
  | "completed"
  | "exit";

export type PlaybackStatus = "playing" | "paused";
export type AudioRole = "focus" | "break" | "transition";
export type SessionKind = "focus" | "break";
export type SessionOutcome = "completed" | "interrupted" | "skipped";
export type PlannedDurationSource =
  | "audio-metadata"
  | "verified-plan"
  | "test-fixture";
export type FocusRailPosition = FocusNominalLabel;
export type FocusRailPlans = Record<FocusNominalLabel, FocusSessionPlan>;

export interface LocalAudioAsset {
  readonly key: string;
  readonly path: string;
  readonly sourceUrl: string;
  readonly displayName: string;
  readonly role: AudioRole;
}

export interface PlannedDuration {
  readonly milliseconds: number;
  readonly source: PlannedDurationSource;
}

export interface FocusSessionPlan {
  readonly kind: "focus";
  readonly nominalLabel: FocusNominalLabel;
  readonly audio: LocalAudioAsset;
  readonly plannedDuration: PlannedDuration;
}

export interface BreakSessionPlan {
  readonly kind: "break";
  readonly nominalLabel: BreakNominalLabel;
  readonly audio: LocalAudioAsset;
  readonly plannedDuration: PlannedDuration;
}

export type SessionPlan = FocusSessionPlan | BreakSessionPlan;

export interface SessionResult {
  readonly id: string;
  readonly kind: SessionKind;
  readonly nominalLabel: SessionNominalLabel;
  readonly audio: LocalAudioAsset;
  readonly plannedDuration: PlannedDuration;
  readonly outcome: SessionOutcome;
  readonly startedAtIso: string;
  readonly endedAtIso: string;
  readonly countsAsCompleted: boolean;
}

export interface StartingSessionState {
  readonly status: "starting";
}

export interface SelectSessionState {
  readonly status: "select";
  readonly lastResult?: SessionResult;
}

export interface TransitionSessionState {
  readonly status: "transition";
  readonly next: SessionPlan;
  readonly startedAtIso: string;
  readonly previousFocusResult?: SessionResult;
  readonly latestResult?: SessionResult;
  readonly railPosition: FocusRailPosition;
  readonly railPlans: FocusRailPlans;
}

export interface ActiveFocusSessionState {
  readonly status: "focus";
  readonly plan: FocusSessionPlan;
  readonly playback: PlaybackStatus;
  readonly startedAtIso: string;
  readonly railPosition: FocusRailPosition;
  readonly railPlans: FocusRailPlans;
}

export interface ActiveBreakSessionState {
  readonly status: "break";
  readonly plan: BreakSessionPlan;
  readonly playback: PlaybackStatus;
  readonly startedAtIso: string;
  readonly focusResult: SessionResult;
  readonly railPosition: Exclude<FocusRailPosition, "45">;
  readonly railPlans: FocusRailPlans;
}

export interface CompletedSessionState {
  readonly status: "completed";
  readonly result: SessionResult;
  readonly railPosition: "45";
  readonly railPlans: FocusRailPlans;
}

export interface ExitSessionState {
  readonly status: "exit";
  readonly lastResult?: SessionResult;
}

export type SessionState =
  | StartingSessionState
  | SelectSessionState
  | TransitionSessionState
  | ActiveFocusSessionState
  | ActiveBreakSessionState
  | CompletedSessionState
  | ExitSessionState;

export type SessionEvent =
  | { readonly type: "APP_STARTED" }
  | {
      readonly type: "START_FOCUS";
      readonly plan: FocusSessionPlan;
      readonly railPlans?: FocusRailPlans;
      readonly timestampIso?: string;
    }
  | { readonly type: "TRANSITION_DONE"; readonly timestampIso?: string }
  | { readonly type: "PLAY"; readonly timestampIso?: string }
  | { readonly type: "PAUSE"; readonly timestampIso?: string }
  | { readonly type: "TICK" }
  | { readonly type: "FOCUS_COMPLETED"; readonly timestampIso?: string }
  | { readonly type: "BREAK_COMPLETED"; readonly timestampIso?: string }
  | { readonly type: "COMPLETED_SCREEN_DONE" }
  | { readonly type: "NEXT"; readonly timestampIso?: string }
  | { readonly type: "STOP_SESSION"; readonly timestampIso?: string }
  | { readonly type: "DISCARD_SESSION"; readonly timestampIso?: string }
  | { readonly type: "FINALIZE_SESSION"; readonly timestampIso?: string }
  | { readonly type: "CLOSE_APP"; readonly timestampIso?: string };

export const focusAudioByNominalLabel: Record<
  FocusNominalLabel,
  LocalAudioAsset
> = {
  "15": {
    key: "focus-15",
    path: "resources/pomodoro-session-audios/15 minutes session.mp3",
    sourceUrl: "/pomodoro-session-audios/15 minutes session.mp3",
    displayName: "Lofi Desk Study Beat",
    role: "focus",
  },
  "30": {
    key: "focus-30",
    path: "resources/pomodoro-session-audios/30 minutes session.mp3",
    sourceUrl: "/pomodoro-session-audios/30 minutes session.mp3",
    displayName: "Lofi Desk Study Beat",
    role: "focus",
  },
  "45": {
    key: "focus-45",
    path: "resources/pomodoro-session-audios/45 minutes session.mp3",
    sourceUrl: "/pomodoro-session-audios/45 minutes session.mp3",
    displayName: "Lofi Desk Study Beat",
    role: "focus",
  },
};

export const breakAudio: LocalAudioAsset = {
  key: "break-5",
  path: "resources/pomodoro-session-audios/5 minutes rest session.mp3",
  sourceUrl: "/pomodoro-session-audios/5 minutes rest session.mp3",
  displayName: "Tea Time Lofi",
  role: "break",
};

export const interludeAudio: LocalAudioAsset = {
  key: "interlude",
  path: "resources/pomodoro-session-audios/interlude session.mp3",
  sourceUrl: "/pomodoro-session-audios/interlude session.mp3",
  displayName: "Transition",
  role: "transition",
};

export const verifiedInterludeDuration: PlannedDuration = {
  milliseconds: 7_000,
  source: "verified-plan",
};

export const verifiedBreakDuration: PlannedDuration = {
  milliseconds: 350_870,
  source: "verified-plan",
};

export const breakSessionPlan: BreakSessionPlan = {
  kind: "break",
  nominalLabel: "5",
  audio: breakAudio,
  plannedDuration: verifiedBreakDuration,
};

export function createFocusSessionPlan(
  nominalLabel: FocusNominalLabel,
  plannedDuration: PlannedDuration,
): FocusSessionPlan {
  return {
    kind: "focus",
    nominalLabel,
    audio: focusAudioByNominalLabel[nominalLabel],
    plannedDuration,
  };
}
