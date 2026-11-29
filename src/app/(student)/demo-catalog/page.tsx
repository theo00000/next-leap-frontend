import type { Metadata } from "next";
import { StudentDemoCatalog } from "@/features/student/student-demo-catalog";
import { StudentDemoGate } from "@/features/student/student-demo-gate";

export const metadata: Metadata = {
  title: "Katalog demo mahasiswa | Next Leap",
  robots: { index: false, follow: false },
};

export default function StudentDemoCatalogPage() {
  return <StudentDemoGate><StudentDemoCatalog /></StudentDemoGate>;
}
