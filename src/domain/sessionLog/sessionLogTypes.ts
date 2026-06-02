import type {
  AudioRole,
  PlannedDuration,
  SessionKind,
  SessionNominalLabel,
  SessionOutcome,
} from "../session";

export const sessionLogFormatVersion = 1;

export interface SessionLogAudioInfo {
  readonly key: string;
  readonly path: string;
  readonly sourceUrl: string;
  readonly displayName: string;
  readonly role: AudioRole;
}

export interface SessionLogEntry {
  readonly id: string;
  readonly version: typeof sessionLogFormatVersion;
  readonly sessionKind: SessionKind;
  readonly nominalLabel: SessionNominalLabel;
  readonly audio: SessionLogAudioInfo;
  readonly plannedDuration: PlannedDuration;
  readonly actualDurationMs: number;
  readonly outcome: SessionOutcome;
  readonly startedAtIso: string;
  readonly endedAtIso: string;
  readonly recordedAtIso: string;
  readonly countsAsCompleted: boolean;
}
