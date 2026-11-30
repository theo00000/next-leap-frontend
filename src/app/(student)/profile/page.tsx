import type { Metadata } from "next";
import { StudentDemoGate } from "@/features/student/student-demo-gate";
import { StudentProfileReview } from "@/features/student/student-profile";

export const metadata: Metadata = { title: "Profil Demo | Next Leap" };

export default function ProfilePage() {
  return (
    <StudentDemoGate>
      <StudentProfileReview />
    </StudentDemoGate>
  );
}
