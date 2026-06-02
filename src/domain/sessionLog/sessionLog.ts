import type { SessionResult } from "../session";
import {
  sessionLogFormatVersion,
  type SessionLogAudioInfo,
  type SessionLogEntry,
} from "./sessionLogTypes";

export function createSessionLogEntry(
  result: SessionResult,
  recordedAtIso = result.endedAtIso,
): SessionLogEntry {
  return {
    id: result.id,
    version: sessionLogFormatVersion,
    sessionKind: result.kind,
    nominalLabel: result.nominalLabel,
    audio: toSessionLogAudioInfo(result),
    plannedDuration: result.plannedDuration,
    actualDurationMs: calculateActualDurationMs(
      result.startedAtIso,
      result.endedAtIso,
    ),
    outcome: result.outcome,
    startedAtIso: result.startedAtIso,
    endedAtIso: result.endedAtIso,
    recordedAtIso,
    countsAsCompleted: result.countsAsCompleted,
  };
}

export function countCompletedFocusForLocalDate(
  entries: readonly SessionLogEntry[],
  date = new Date(),
): number {
  const targetDateKey = toLocalDateKey(date);

  return entries.filter(
    (entry) =>
      entry.sessionKind === "focus" &&
      entry.outcome === "completed" &&
      entry.countsAsCompleted &&
      toLocalDateKey(new Date(entry.endedAtIso)) === targetDateKey,
  ).length;
}

export function parseSessionLogEntries(
  serializedEntries: string | null,
): SessionLogEntry[] {
  if (!serializedEntries) {
    return [];
  }

  try {
    const value = JSON.parse(serializedEntries) as unknown;

    if (!Array.isArray(value)) {
      return [];
    }

    return value.filter(isSessionLogEntry);
  } catch {
    return [];
  }
}

export function serializeSessionLogEntries(
  entries: readonly SessionLogEntry[],
): string {
  return JSON.stringify(entries);
}

function toSessionLogAudioInfo(result: SessionResult): SessionLogAudioInfo {
  return {
    key: result.audio.key,
    path: result.audio.path,
    sourceUrl: result.audio.sourceUrl,
    displayName: result.audio.displayName,
    role: result.audio.role,
  };
}

function calculateActualDurationMs(
  startedAtIso: string,
  endedAtIso: string,
): number {
  const startedAtMs = Date.parse(startedAtIso);
  const endedAtMs = Date.parse(endedAtIso);

  if (!Number.isFinite(startedAtMs) || !Number.isFinite(endedAtMs)) {
    return 0;
  }

  return Math.max(0, endedAtMs - startedAtMs);
}

function toLocalDateKey(date: Date): string {
  const year = date.getFullYear().toString().padStart(4, "0");
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const day = date.getDate().toString().padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function isSessionLogEntry(value: unknown): value is SessionLogEntry {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === "string" &&
    value.version === sessionLogFormatVersion &&
    (value.sessionKind === "focus" || value.sessionKind === "break")
  ) && (
    value.nominalLabel === "15" ||
    value.nominalLabel === "30" ||
    value.nominalLabel === "45" ||
    value.nominalLabel === "5"
  ) && (
    value.outcome === "completed" ||
    value.outcome === "interrupted" ||
    value.outcome === "skipped"
  ) && (
    isLogAudioInfo(value.audio) &&
    isPlannedDuration(value.plannedDuration) &&
    typeof value.actualDurationMs === "number" &&
    typeof value.startedAtIso === "string" &&
    typeof value.endedAtIso === "string" &&
    typeof value.recordedAtIso === "string" &&
    typeof value.countsAsCompleted === "boolean"
  );
}

function isLogAudioInfo(value: unknown): value is SessionLogAudioInfo {
  return (
    isRecord(value) &&
    typeof value.key === "string" &&
    typeof value.path === "string" &&
    typeof value.sourceUrl === "string" &&
    typeof value.displayName === "string" &&
    (value.role === "focus" ||
      value.role === "break" ||
      value.role === "transition")
  );
}

function isPlannedDuration(
  value: unknown,
): value is SessionLogEntry["plannedDuration"] {
  return (
    isRecord(value) &&
    typeof value.milliseconds === "number" &&
    (value.source === "audio-metadata" ||
      value.source === "verified-plan" ||
      value.source === "test-fixture")
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
