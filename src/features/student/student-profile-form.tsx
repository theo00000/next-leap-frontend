"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Chip } from "@/components/ui/chip";
import { Container } from "@/components/ui/container";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { OpportunityCategory } from "@/features/opportunities/model";
import {
  EDUCATION_LEVELS,
  getProfileCompleteness,
  hasRequiredAcademicFields,
  SEMESTER_RANGES,
  type StudentProfile,
} from "./demo/model";

const interestOptions = [
  "UI/UX Design",
  "AI & Machine Learning",
  "Business Case",
  "Software Engineering",
  "Product Management",
  "Riset Ilmiah & LKTI",
  "Debat & Model UN",
];

const categoryOptions: { value: OpportunityCategory; label: string }[] = [
  { value: "competition", label: "Kompetisi" },
  { value: "scholarship", label: "Beasiswa" },
  { value: "upskilling", label: "Upskilling" },
];

const demoUniversities = [
  "Universitas Reka Nusantara",
  "Politeknik Peluang Reka",
  "Institut Kampus Cakrawala Demo",
];

type ProfileDraft = Pick<
  StudentProfile,
  "university" | "educationLevel" | "major" | "semesterRange" | "interests" | "preferredCategories"
> & { gpa: string };

type FormErrors = Partial<Record<keyof ProfileDraft, string>>;
type ProfileAction = "complete" | "later" | "skip" | "update";

function parseGpa(value: string): number | null | undefined {
  const input = value.trim();
  if (!input) return null;
  if (!/^\d+(?:[.,]\d+)?$/.test(input)) return undefined;

  const gpa = Number(input.replace(",", "."));
  return gpa >= 0 && gpa <= 4 ? gpa : undefined;
}

export function StudentProfileForm({
  initialProfile,
  mode = "onboarding",
  onCancel,
  onSave,
}: {
  initialProfile: StudentProfile;
  mode?: "onboarding" | "profile";
  onCancel?: () => void;
  onSave: (profile: StudentProfile) => void;
}) {
  const form = useRef<HTMLFormElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const isProfileEdit = mode === "profile";
  const [draft, setDraft] = useState<ProfileDraft>(() => ({
    university: initialProfile.university,
    educationLevel: initialProfile.educationLevel,
    major: initialProfile.major,
    semesterRange: initialProfile.semesterRange,
    gpa: initialProfile.gpa === null ? "" : String(initialProfile.gpa),
    interests: initialProfile.interests,
    preferredCategories: initialProfile.preferredCategories,
  }));
  const [customInterest, setCustomInterest] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const gpa = parseGpa(draft.gpa);
  const profile: StudentProfile = {
    ...initialProfile,
    ...draft,
    university: draft.university.trim(),
    major: draft.major.trim(),
    gpa: gpa ?? null,
  };
  const progress = getProfileCompleteness(profile);
  const visibleInterests = [...new Set([...interestOptions, ...draft.interests])];

  useEffect(() => {
    if (isProfileEdit) heading.current?.focus();
  }, [isProfileEdit]);

  function updateDraft<K extends keyof ProfileDraft>(field: K, value: ProfileDraft[K]) {
    setDraft((current) => ({ ...current, [field]: value }));
    setErrors((current) => current[field] ? { ...current, [field]: undefined } : current);
  }

  function addCustomInterest() {
    const entered = customInterest.trim();
    if (!entered) return;

    const existing = visibleInterests.find((interest) => interest.toLowerCase() === entered.toLowerCase());
    const interest = existing ?? entered;
    if (!draft.interests.includes(interest)) {
      updateDraft("interests", [...draft.interests, interest]);
    }
    setCustomInterest("");
  }

  function save(action: ProfileAction) {
    const nextErrors: FormErrors = {};
    if (action === "complete" && !hasRequiredAcademicFields(profile)) {
      if (!profile.educationLevel) nextErrors.educationLevel = "Pilih jenjang pendidikan.";
      if (!profile.major) nextErrors.major = "Isi jurusan atau program studi.";
      if (!profile.semesterRange) nextErrors.semesterRange = "Pilih rentang semester.";
    }
    if (gpa === undefined && action !== "skip") {
      nextErrors.gpa = "Masukkan IPK antara 0,00 dan 4,00, atau kosongkan kolom ini.";
    }

    setErrors(nextErrors);
    const [firstError] = Object.keys(nextErrors);
    if (firstError) {
      const input = form.current?.elements.namedItem(firstError);
      if (input instanceof HTMLElement) input.focus();
      return;
    }

    onSave({
      ...profile,
      gpa: gpa === undefined ? initialProfile.gpa : gpa,
      onboardingCompleted: action === "complete" || (
        action === "update" && initialProfile.onboardingCompleted && hasRequiredAcademicFields(profile)
      ),
    });
  }

  return (
    <form
      ref={form}
      aria-label={isProfileEdit ? "Edit profil demo" : "Onboarding profil demo"}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        save(isProfileEdit ? "update" : "complete");
      }}
    >
      <div className="border-b border-border bg-surface-hero">
        <Container className="py-5 md:py-7">
          <div className="mx-auto grid max-w-4xl gap-3 md:grid-cols-[minmax(0,1fr)_minmax(13rem,18rem)] md:items-start md:gap-6">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-muted-foreground">Profil mahasiswa demo</p>
              <h1
                ref={heading}
                tabIndex={isProfileEdit ? -1 : undefined}
                className="mt-1 text-section-mobile leading-tight font-bold md:text-section"
              >
                {isProfileEdit ? "Edit profil demo" : "Selamat Datang di Next Leap"}
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
                Isi data akademik dan minat untuk melihat rekomendasi Top Picks. Gunakan data fiktif untuk profil demo ini.
              </p>
            </div>

            <div className="min-w-0">
              <div className="rounded-control border border-border bg-surface px-3 py-2.5 sm:px-4">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-x-4 text-sm font-semibold">
                  <span>Progres profil</span>
                  <span className="tabular-nums">{progress.percent}%</span>
                </div>
                <progress
                  aria-label="Progres profil"
                  aria-valuetext={`${progress.completed} dari ${progress.total} bagian terisi`}
                  className="block h-2 w-full appearance-none overflow-hidden rounded-full bg-input-border [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-input-border [&::-webkit-progress-value]:bg-primary"
                  value={progress.completed}
                  max={progress.total}
                />
              </div>
              {!isProfileEdit && (
                <button type="button" onClick={() => save("later")} className="inline-flex min-h-10 items-center rounded-control text-start text-sm font-semibold text-secondary underline-offset-4 hover:underline focus-visible:underline">
                  Simpan &amp; Lanjut Nanti
                </button>
              )}
            </div>
          </div>
        </Container>
      </div>

      <Container className="py-5 md:py-7">
        <div className="mx-auto max-w-4xl space-y-4">
          <Card className="p-4 sm:p-5">
            <fieldset className="min-w-0">
              <legend className="font-heading text-xl font-bold md:text-card-title">Informasi akademik</legend>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                Jenjang, jurusan, dan semester wajib untuk mempersonalisasi rekomendasi awal.
              </p>
              <div className="mt-4 grid items-start gap-4 sm:grid-cols-2">
                <div className="min-w-0 sm:col-span-2">
                  <Input
                    label="Asal perguruan tinggi (opsional)"
                    name="university"
                    placeholder="Cari atau ketik kampus contoh"
                    list="demo-universities"
                    value={draft.university}
                    onChange={(event) => updateDraft("university", event.currentTarget.value)}
                  />
                  <datalist id="demo-universities">
                    {demoUniversities.map((university) => <option key={university} value={university} />)}
                  </datalist>
                </div>
                <Select
                  label="Jenjang pendidikan"
                  name="educationLevel"
                  required={!isProfileEdit}
                  value={draft.educationLevel}
                  error={errors.educationLevel}
                  onChange={(event) => {
                    const value = event.currentTarget.value;
                    updateDraft("educationLevel", EDUCATION_LEVELS.find((level) => level === value) ?? "");
                  }}
                >
                  <option value="">Pilih jenjang</option>
                  {EDUCATION_LEVELS.map((level) => <option key={level}>{level}</option>)}
                </Select>
                <Input
                  label="Jurusan atau program studi"
                  name="major"
                  placeholder="Contoh: Sistem Informasi"
                  required={!isProfileEdit}
                  value={draft.major}
                  error={errors.major}
                  onChange={(event) => updateDraft("major", event.currentTarget.value)}
                />
                <Select
                  label="Rentang semester"
                  name="semesterRange"
                  required={!isProfileEdit}
                  value={draft.semesterRange}
                  error={errors.semesterRange}
                  onChange={(event) => {
                    const value = event.currentTarget.value;
                    updateDraft("semesterRange", SEMESTER_RANGES.find((range) => range === value) ?? "");
                  }}
                >
                  <option value="">Pilih semester</option>
                  {SEMESTER_RANGES.map((range) => <option key={range}>{range}</option>)}
                </Select>
                <Input
                  label="IPK terakhir (opsional)"
                  name="gpa"
                  inputMode="decimal"
                  placeholder="Contoh: 3,50"
                  hint="Skala 0,00–4,00. Boleh dikosongkan."
                  value={draft.gpa}
                  error={errors.gpa}
                  onChange={(event) => updateDraft("gpa", event.currentTarget.value)}
                />
              </div>
            </fieldset>
          </Card>

          <Card className="space-y-4 p-4 sm:p-5">
            <fieldset className="min-w-0">
              <legend className="font-heading text-xl font-bold md:text-card-title">Fokus minat</legend>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">Pilih topik yang ingin kamu jelajahi.</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {visibleInterests.map((interest) => {
                  const selected = draft.interests.includes(interest);
                  return (
                    <Chip
                      key={interest}
                      className="max-w-full wrap-anywhere"
                      pressed={selected}
                      onClick={() => updateDraft(
                        "interests",
                        selected ? draft.interests.filter((item) => item !== interest) : [...draft.interests, interest],
                      )}
                    >
                      {interest}
                    </Chip>
                  );
                })}
              </div>
              <div className="mt-4 flex flex-wrap items-end gap-3">
                <div className="min-w-0 flex-[1_1_12rem]">
                  <Input
                    label="Minat tambahan (opsional)"
                    name="customInterest"
                    placeholder="Ketik minat lain"
                    value={customInterest}
                    onChange={(event) => setCustomInterest(event.currentTarget.value)}
                    onKeyDown={(event) => {
                      if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
                      event.preventDefault();
                      addCustomInterest();
                    }}
                  />
                </div>
                <Button variant="secondary" disabled={!customInterest.trim()} onClick={addCustomInterest}>
                  Tambahkan minat
                </Button>
              </div>
            </fieldset>

            <div className="border-t border-border pt-4">
              <fieldset className="min-w-0">
                <legend className="font-heading text-lg font-bold">Jenis peluang</legend>
                <div className="mt-2 grid min-w-0 gap-2 sm:grid-cols-3">
                  {categoryOptions.map(({ value, label }) => (
                    <div key={value} className="min-w-0 rounded-control border border-input-border px-3 has-checked:border-secondary has-checked:bg-surface-hero">
                      <Checkbox
                        label={label}
                        name="preferredCategories"
                        value={value}
                        checked={draft.preferredCategories.includes(value)}
                        onChange={(event) => updateDraft(
                          "preferredCategories",
                          event.currentTarget.checked
                            ? [...draft.preferredCategories, value]
                            : draft.preferredCategories.filter((category) => category !== value),
                        )}
                      />
                    </div>
                  ))}
                </div>
              </fieldset>
            </div>
          </Card>

          <div className="space-y-2 border-t border-border pt-4">
            {Object.values(errors).some(Boolean) && (
              <p role="alert" className="mb-3 rounded-control border border-danger/40 bg-match-surface px-3 py-2 text-sm font-semibold">Periksa isian yang ditandai sebelum menyimpan.</p>
            )}
            {isProfileEdit ? (
              <div className="flex flex-wrap gap-3">
                <Button type="submit">Simpan perubahan</Button>
                {onCancel && <Button variant="secondary" onClick={onCancel}>Batal</Button>}
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <Button type="submit" className="w-full px-4! text-sm! sm:w-auto sm:text-base!">Simpan &amp; Lihat Rekomendasi Top Picks</Button>
                <button
                  type="button"
                  onClick={() => save("skip")}
                  className="min-h-10 rounded-control text-start text-sm font-semibold text-secondary underline-offset-4 hover:underline focus-visible:underline"
                >
                  Lewati dulu, atur nanti di profil
                </button>
              </div>
            )}
            <Link href="/login#informasi-legal" className="inline-flex min-h-10 items-center rounded-control text-sm text-secondary underline underline-offset-4">
              Syarat &amp; Ketentuan dan Kebijakan Privasi
            </Link>
          </div>
        </div>
      </Container>
    </form>
  );
}
