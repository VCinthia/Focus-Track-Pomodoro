import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { SessionResult, SessionState } from "../../domain/session";
import {
  countCompletedFocusForLocalDate,
  createSessionLogEntry,
  type SessionLogEntry,
} from "../../domain/sessionLog";
import {
  createBrowserSessionLogStore,
} from "../../infrastructure/store";

export interface PersistedSessionLogState {
  readonly completedFocusToday: number;
  readonly entries: readonly SessionLogEntry[];
  readonly isAvailable: boolean;
  readonly persistResult: (result: SessionResult | null) => void;
  readonly persistResultFromState: (state: SessionState) => void;
}

export function usePersistedSessionLog(
  sessionState: SessionState,
): PersistedSessionLogState {
  const store = useMemo(() => createBrowserSessionLogStore(), []);
  const [entries, setEntries] = useState<readonly SessionLogEntry[]>(() =>
    store?.listEntries() ?? [],
  );
  const persistedIdsRef = useRef(
    new Set(entries.map((entry) => entry.id)),
  );

  const persistResult = useCallback(
    (result: SessionResult | null) => {
      if (!store || !result || persistedIdsRef.current.has(result.id)) {
        return;
      }

      try {
        const nextEntries = store.appendEntry(createSessionLogEntry(result));
        persistedIdsRef.current = new Set(
          nextEntries.map((entry) => entry.id),
        );
        setEntries(nextEntries);
      } catch (error) {
        console.error("Failed to persist local session log entry.", error);
      }
    },
    [store],
  );

  const persistResultFromState = useCallback(
    (state: SessionState) => {
      persistResult(getPersistableSessionResult(state));
    },
    [persistResult],
  );

  useEffect(() => {
    persistResultFromState(sessionState);
  }, [persistResultFromState, sessionState]);

  return {
    completedFocusToday: countCompletedFocusForLocalDate(entries),
    entries,
    isAvailable: store !== null,
    persistResult,
    persistResultFromState,
  };
}

export function getPersistableSessionResult(
  sessionState: SessionState,
): SessionResult | null {
  if (sessionState.status === "select" || sessionState.status === "exit") {
    return sessionState.lastResult ?? null;
  }

  if (sessionState.status === "completed") {
    return sessionState.result;
  }

  if (sessionState.status === "transition") {
    return sessionState.latestResult ?? null;
  }

  return null;
}
