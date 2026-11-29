import type { Metadata } from "next";
import { OperationManageOpportunities } from "@/features/operation/operation-manage-opportunities";

export const metadata: Metadata = { title: "Kelola data peluang demo | Next Leap" };

export default function OperationDemoOpportunitiesPage() {
  return <OperationManageOpportunities />;
}
