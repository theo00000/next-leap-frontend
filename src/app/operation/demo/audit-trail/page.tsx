import type { Metadata } from "next";
import { OperationAuditTrail } from "@/features/operation/operation-audit-trail";

export const metadata: Metadata = { title: "Audit Trail Demo | Next Leap Operation" };

export default function OperationAuditTrailPage() {
  return <OperationAuditTrail />;
}
