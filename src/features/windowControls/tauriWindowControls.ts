import { invoke } from "@tauri-apps/api/core";
import {
  getCurrentWindow,
  type CloseRequestedEvent,
} from "@tauri-apps/api/window";

export type WindowControlResult =
  | { readonly status: "handled" }
  | { readonly status: "unavailable" }
  | { readonly status: "failed"; readonly error: unknown };

export function isTauriRuntime(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

export function closeCurrentWindow(): Promise<WindowControlResult> {
  return runTauriAction(() => invoke("exit_app"));
}

export function minimizeCurrentWindow(): Promise<WindowControlResult> {
  return runTauriAction(() => getCurrentWindow().minimize());
}

export function startCurrentWindowDrag(): Promise<WindowControlResult> {
  return runTauriAction(() => getCurrentWindow().startDragging());
}

export async function registerCloseRequested(
  onCloseRequested: (event: CloseRequestedEvent) => void | Promise<void>,
): Promise<() => void> {
  if (!isTauriRuntime()) {
    return () => {};
  }

  try {
    return await getCurrentWindow().onCloseRequested((event) => {
      void onCloseRequested(event);
    });
  } catch (error) {
    console.error("Failed to register Tauri close handler.", error);
    return () => {};
  }
}

async function runTauriAction(
  action: () => Promise<unknown>,
): Promise<WindowControlResult> {
  if (!isTauriRuntime()) {
    return { status: "unavailable" };
  }

  try {
    await action();
    return { status: "handled" };
  } catch (error) {
    console.error("Tauri window control failed.", error);
    return { status: "failed", error };
  }
}
