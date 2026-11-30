import type { Metadata } from "next";
import { OperationDemoEditor } from "@/features/operation/operation-demo-editor";

export const metadata: Metadata = { title: "Input peluang demo | Next Leap Operation" };

export default function OperationDemoInputPage() {
  return <OperationDemoEditor />;
}
