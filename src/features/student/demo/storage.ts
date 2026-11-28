import { OPPORTUNITY_CATEGORIES } from "@/features/opportunities/model";
import { EDUCATION_LEVELS, SEMESTER_RANGES, type StudentProfile } from "./model";

export const STUDENT_DEMO_STORAGE_KEY = "next-leap:student-demo:v1";

export type StudentDemoRecord = {
  profile: StudentProfile;
  savedIds: readonly string[];
};

export type StudentDemoAdapter = {
  load(): StudentDemoRecord | null;
  save(record: StudentDemoRecord): void;
  clear(): void;
  subscribe?(onChange: () => void): () => void;
};

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isOneOf<Value extends string>(choices: readonly Value[], value: unknown): value is Value {
  return choices.some((choice) => choice === value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item: unknown) => typeof item === "string");
}

function copyProfile(profile: StudentProfile): StudentProfile {
  return {
    displayName: profile.displayName,
    university: profile.university,
    educationLevel: profile.educationLevel,
    major: profile.major,
    semesterRange: profile.semesterRange,
    gpa: profile.gpa,
    interests: [...profile.interests],
    preferredCategories: [...profile.preferredCategories],
    onboardingCompleted: profile.onboardingCompleted,
  };
}

function parseProfile(value: unknown): StudentProfile | null {
  if (!isObject(value)) return null;

  const { displayName, university, educationLevel, major, semesterRange, gpa, interests, preferredCategories, onboardingCompleted } = value;
  if (
    typeof displayName !== "string" ||
    typeof university !== "string" ||
    (!isOneOf(EDUCATION_LEVELS, educationLevel) && educationLevel !== "") ||
    typeof major !== "string" ||
    (!isOneOf(SEMESTER_RANGES, semesterRange) && semesterRange !== "") ||
    (gpa !== null && (typeof gpa !== "number" || !Number.isFinite(gpa) || gpa < 0 || gpa > 4)) ||
    !isStringArray(interests) ||
    !Array.isArray(preferredCategories) ||
    !preferredCategories.every((category: unknown) => isOneOf(OPPORTUNITY_CATEGORIES, category)) ||
    typeof onboardingCompleted !== "boolean"
  ) return null;

  return copyProfile({ displayName, university, educationLevel, major, semesterRange, gpa, interests, preferredCategories, onboardingCompleted });
}

function parseRecord(raw: string | null): StudentDemoRecord | null {
  if (!raw) return null;

  const value: unknown = JSON.parse(raw);
  if (!isObject(value) || value.version !== 1 || !isStringArray(value.savedIds)) return null;

  const profile = parseProfile(value.profile);
  return profile ? { profile, savedIds: [...new Set(value.savedIds)] } : null;
}

export const browserStudentDemoAdapter: StudentDemoAdapter = {
  load() {
    try {
      return parseRecord(window.localStorage.getItem(STUDENT_DEMO_STORAGE_KEY));
    } catch {
      return null;
    }
  },
  save({ profile, savedIds }) {
    try {
      window.localStorage.setItem(
        STUDENT_DEMO_STORAGE_KEY,
        JSON.stringify({ version: 1, profile: copyProfile(profile), savedIds: [...new Set(savedIds)] }),
      );
    } catch {
      // The active demo remains usable for this visit if browser storage is unavailable.
    }
  },
  clear() {
    try {
      window.localStorage.removeItem(STUDENT_DEMO_STORAGE_KEY);
    } catch {
      // Nothing can be cleared in the browser when storage is unavailable.
    }
  },
  subscribe(onChange) {
    function handleStorage(event: StorageEvent) {
      if (event.key === STUDENT_DEMO_STORAGE_KEY || event.key === null) onChange();
    }

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  },
};
