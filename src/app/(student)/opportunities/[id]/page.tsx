import { notFound } from "next/navigation";
import { DEMO_NOW, getPublicOpportunity } from "@/features/opportunities/data";
import { OpportunityDetail } from "@/features/opportunities/opportunity-detail";

export default async function OpportunityDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const opportunity = getPublicOpportunity(id, DEMO_NOW);

  if (!opportunity) notFound();

  return <OpportunityDetail opportunity={opportunity} now={DEMO_NOW} />;
}
