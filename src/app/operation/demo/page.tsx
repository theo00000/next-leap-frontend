import type { Metadata } from "next";
import { OperationDashboard } from "@/features/operation/operation-dashboard";

export const metadata: Metadata = { title: "Dashboard demo | Next Leap Operation" };

export default function OperationDemoPage() {
  return <OperationDashboard />;
}
