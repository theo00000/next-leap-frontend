import type { OpportunityCategory } from "@/features/opportunities/model";

export const EDUCATION_LEVELS = ["D3", "D4", "S1"] as const;
export const SEMESTER_RANGES = ["Sem 1–2", "Sem 3–4", "Sem 5–6", "Sem 7–8"] as const;

export type EducationLevel = (typeof EDUCATION_LEVELS)[number];
export type SemesterRange = (typeof SEMESTER_RANGES)[number];

// Frontend presentation model for the student experience. There is no backing API contract yet.
export type StudentProfile = {
  displayName: string;
  university: string;
  educationLevel: EducationLevel | "";
  major: string;
  semesterRange: SemesterRange | "";
  gpa: number | null;
  interests: string[];
  preferredCategories: OpportunityCategory[];
  onboardingCompleted: boolean;
};

export function createDemoProfile(): StudentProfile {
  return {
    displayName: "Alya Demo",
    university: "Universitas Reka Nusantara",
    educationLevel: "S1",
    major: "Sistem Informasi",
    semesterRange: "",
    gpa: null,
    interests: ["Software Engineering", "UI/UX Design"],
    preferredCategories: ["competition", "upskilling"],
    onboardingCompleted: false,
  };
}

export function hasRequiredAcademicFields(profile: StudentProfile): boolean {
  return Boolean(profile.educationLevel && profile.major.trim() && profile.semesterRange);
}

export function getProfileCompleteness(profile: StudentProfile) {
  const fields = [
    profile.university.trim(),
    profile.educationLevel,
    profile.major.trim(),
    profile.semesterRange,
    profile.interests.some((interest) => interest.trim()),
    profile.preferredCategories.length,
  ];
  const completed = fields.filter(Boolean).length;
  const total = fields.length;

  return { completed, total, percent: Math.round((completed / total) * 100) };
}
