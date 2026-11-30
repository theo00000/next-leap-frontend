import type { Metadata } from "next";
import { OperationDemoEditor } from "@/features/operation/operation-demo-editor";

export const metadata: Metadata = { title: "Edit peluang demo | Next Leap Operation" };

export default async function OperationDemoEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <OperationDemoEditor id={id} />;
}
