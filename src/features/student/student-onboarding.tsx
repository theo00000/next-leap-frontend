"use client";

import { useRouter } from "next/navigation";
import { useStudentDemo } from "./demo/provider";
import { StudentProfileForm } from "./student-profile-form";

export function StudentOnboarding() {
  const { profile, saveProfile } = useStudentDemo();
  const router = useRouter();

  if (!profile) return null;

  return (
    <StudentProfileForm
      initialProfile={profile}
      onSave={(updatedProfile) => {
        saveProfile(updatedProfile);
        router.push("/top-picks");
      }}
    />
  );
}
