import type { ReactNode } from "react";
import { StudentDemoProvider } from "@/features/student/demo/provider";
import { StudentFooter } from "@/features/student/student-footer";
import { StudentHeader } from "@/features/student/student-header";

export default function StudentLayout({ children }: { children: ReactNode }) {
  return (
    <StudentDemoProvider>
      <StudentHeader />
      <main id="main-content" tabIndex={-1} className="flex-1">{children}</main>
      <StudentFooter />
    </StudentDemoProvider>
  );
}
