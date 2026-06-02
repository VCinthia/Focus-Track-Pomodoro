import {
  parseSessionLogEntries,
  serializeSessionLogEntries,
  type SessionLogEntry,
} from "../../domain/sessionLog";

export const sessionLogStorageKey = "widget-pomodoro.session-log.v1";

export interface StringKeyValueStore {
  readonly getItem: (key: string) => string | null;
  readonly setItem: (key: string, value: string) => void;
  readonly removeItem: (key: string) => void;
}

export interface SessionLogStore {
  readonly listEntries: () => SessionLogEntry[];
  readonly appendEntry: (entry: SessionLogEntry) => SessionLogEntry[];
  readonly clearEntries: () => void;
}

export class LocalSessionLogStore implements SessionLogStore {
  constructor(
    private readonly storage: StringKeyValueStore,
    private readonly key = sessionLogStorageKey,
  ) {}

  listEntries(): SessionLogEntry[] {
    return parseSessionLogEntries(this.storage.getItem(this.key));
  }

  appendEntry(entry: SessionLogEntry): SessionLogEntry[] {
    const entries = this.listEntries();

    if (entries.some((existingEntry) => existingEntry.id === entry.id)) {
      return entries;
    }

    const nextEntries = [...entries, entry];
    this.storage.setItem(this.key, serializeSessionLogEntries(nextEntries));

    return nextEntries;
  }

  clearEntries(): void {
    this.storage.removeItem(this.key);
  }
}

export function createBrowserSessionLogStore(): SessionLogStore | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    return new LocalSessionLogStore(window.localStorage);
  } catch (error) {
    console.error("Local session log store is unavailable.", error);
    return null;
  }
}
