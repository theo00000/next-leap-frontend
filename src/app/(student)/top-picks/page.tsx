import type { Metadata } from "next";
import { DEMO_NOW, getPublicOpportunities } from "@/features/opportunities/data";
import { StudentDemoGate } from "@/features/student/student-demo-gate";
import { TopPicks } from "@/features/student/top-picks";

export const metadata: Metadata = { title: "Top Picks | Next Leap" };

export default function TopPicksPage() {
  return (
    <StudentDemoGate>
      <TopPicks opportunities={getPublicOpportunities(DEMO_NOW)} now={DEMO_NOW} />
    </StudentDemoGate>
  );
}
