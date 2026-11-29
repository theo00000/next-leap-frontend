import type { Metadata } from "next";
import { DEMO_NOW, getPublicOpportunities } from "@/features/opportunities/data";
import { StudentDemoGate } from "@/features/student/student-demo-gate";
import { StudentSavedOpportunities } from "@/features/student/student-saved-opportunities";

export const metadata: Metadata = { title: "Peluang Tersimpan | Next Leap" };

export default function SavedOpportunitiesPage() {
  return (
    <StudentDemoGate>
      <StudentSavedOpportunities opportunities={getPublicOpportunities(DEMO_NOW)} now={DEMO_NOW} />
    </StudentDemoGate>
  );
}
