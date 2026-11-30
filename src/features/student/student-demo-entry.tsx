"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useStudentDemo } from "./demo/provider";

export function StudentDemoEntry() {
  const router = useRouter();
  const { hydrated, active, profile, startDemo } = useStudentDemo();

  function enterDemo() {
    startDemo();
    router.push(active && profile.onboardingCompleted ? "/top-picks" : "/onboarding");
  }

  return (
    <Button onClick={enterDemo} disabled={!hydrated} className="w-full sm:w-auto">
      {active ? "Lanjutkan demo mahasiswa" : "Coba demo mahasiswa"}
    </Button>
  );
}
