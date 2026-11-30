import { useSyncExternalStore } from "react";

export const OPERATION_DEMO_ACCESS_KEY = "next-leap:operation-demo-access:v1";

const changeEvent = "next-leap:operation-demo-access-change";
type DemoAccess = "loading" | "inactive" | "active";
let memoryAccess: boolean | undefined;

function getSnapshot(): DemoAccess {
  if (memoryAccess !== undefined) return memoryAccess ? "active" : "inactive";

  try {
    return window.sessionStorage.getItem(OPERATION_DEMO_ACCESS_KEY) === "active" ? "active" : "inactive";
  } catch {
    return "inactive";
  }
}

function getServerSnapshot(): DemoAccess {
  return "loading";
}

function subscribe(onChange: () => void) {
  window.addEventListener(changeEvent, onChange);
  return () => window.removeEventListener(changeEvent, onChange);
}

export function useOperationDemoAccess() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function setOperationDemoAccess(active: boolean) {
  try {
    if (active) window.sessionStorage.setItem(OPERATION_DEMO_ACCESS_KEY, "active");
    else window.sessionStorage.removeItem(OPERATION_DEMO_ACCESS_KEY);
    memoryAccess = undefined;
  } catch {
    // A blocked browser store still allows a demo visit in this tab.
    memoryAccess = active;
  }

  window.dispatchEvent(new Event(changeEvent));
}
