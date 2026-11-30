import type { Metadata } from "next";
import { OperationAuditDetail } from "@/features/operation/operation-audit-trail";

export const metadata: Metadata = { title: "Detail Perubahan Demo | Next Leap Operation" };

export default async function OperationAuditDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <OperationAuditDetail id={id} />;
}
