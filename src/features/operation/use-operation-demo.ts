"use client";

import { useSyncExternalStore } from "react";
import { operationDemoServerSnapshot, readOperationDemo, subscribeToOperationDemo } from "./operation-demo-store";

export function useOperationDemo() {
  return useSyncExternalStore(subscribeToOperationDemo, readOperationDemo, operationDemoServerSnapshot);
}
