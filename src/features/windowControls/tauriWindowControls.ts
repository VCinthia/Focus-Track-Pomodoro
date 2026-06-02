import { getCurrentWindow } from "@tauri-apps/api/window";

export type WindowControlResult =
  | { readonly status: "handled" }
  | { readonly status: "unavailable" }
  | { readonly status: "failed"; readonly error: unknown };

type CurrentWindow = ReturnType<typeof getCurrentWindow>;

export function isTauriRuntime(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

export function minimizeCurrentWindow(): Promise<WindowControlResult> {
  return runWindowAction((currentWindow) => currentWindow.minimize());
}

export function closeCurrentWindow(): Promise<WindowControlResult> {
  return runWindowAction((currentWindow) => currentWindow.close());
}

export async function registerCloseRequested(
  onCloseRequested: () => void,
): Promise<() => void> {
  if (!isTauriRuntime()) {
    return () => {};
  }

  try {
    return await getCurrentWindow().onCloseRequested(() => {
      onCloseRequested();
    });
  } catch (error) {
    console.error("Failed to register Tauri close handler.", error);
    return () => {};
  }
}

async function runWindowAction(
  action: (currentWindow: CurrentWindow) => Promise<void>,
): Promise<WindowControlResult> {
  if (!isTauriRuntime()) {
    return { status: "unavailable" };
  }

  try {
    await action(getCurrentWindow());
    return { status: "handled" };
  } catch (error) {
    console.error("Tauri window control failed.", error);
    return { status: "failed", error };
  }
}
