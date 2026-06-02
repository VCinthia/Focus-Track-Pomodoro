import { describe, expect, it } from "vitest";
import type { SessionLogEntry } from "../../domain/sessionLog";
import {
  LocalSessionLogStore,
  sessionLogStorageKey,
  type StringKeyValueStore,
} from "./sessionLogStore";

describe("LocalSessionLogStore", () => {
  it("appends and lists session log entries from app-owned local storage", () => {
    const storage = new MemoryStringStore();
    const store = new LocalSessionLogStore(storage);
    const entry = createEntry("entry-1");

    expect(store.appendEntry(entry)).toEqual([entry]);
    expect(store.listEntries()).toEqual([entry]);
    expect(storage.getItem(sessionLogStorageKey)).toContain("entry-1");
  });

  it("deduplicates entries by id", () => {
    const store = new LocalSessionLogStore(new MemoryStringStore());
    const entry = createEntry("entry-1");

    store.appendEntry(entry);
    store.appendEntry(entry);

    expect(store.listEntries()).toEqual([entry]);
  });

  it("ignores malformed stored data and can clear entries", () => {
    const storage = new MemoryStringStore();
    const store = new LocalSessionLogStore(storage);

    storage.setItem(sessionLogStorageKey, "{bad-json");

    expect(store.listEntries()).toEqual([]);

    store.appendEntry(createEntry("entry-1"));
    store.clearEntries();

    expect(store.listEntries()).toEqual([]);
  });
});

class MemoryStringStore implements StringKeyValueStore {
  private readonly values = new Map<string, string>();

  getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.values.set(key, value);
  }

  removeItem(key: string): void {
    this.values.delete(key);
  }
}

function createEntry(id: string): SessionLogEntry {
  return {
    id,
    version: 1,
    sessionKind: "focus",
    nominalLabel: "15",
    audio: {
      key: "focus-15",
      path: "resources/pomodoro-session-audios/15 minutes session.mp3",
      sourceUrl: "/pomodoro-session-audios/15 minutes session.mp3",
      displayName: "15 minutes session.mp3",
      role: "focus",
    },
    plannedDuration: {
      milliseconds: 900_000,
      source: "test-fixture",
    },
    actualDurationMs: 900_000,
    outcome: "completed",
    startedAtIso: "2026-06-01T10:00:00.000Z",
    endedAtIso: "2026-06-01T10:15:00.000Z",
    recordedAtIso: "2026-06-01T10:15:00.000Z",
    countsAsCompleted: true,
  };
}
