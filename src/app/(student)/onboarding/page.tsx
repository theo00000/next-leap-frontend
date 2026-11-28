import type { Metadata } from "next";
import { StudentDemoGate } from "@/features/student/student-demo-gate";
import { StudentOnboarding } from "@/features/student/student-onboarding";

export const metadata: Metadata = {
  title: "Onboarding Mahasiswa | Next Leap",
};

export default function OnboardingPage() {
  return (
    <StudentDemoGate>
      <StudentOnboarding />
    </StudentDemoGate>
  );
}
