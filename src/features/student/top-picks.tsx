"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { Container } from "@/components/ui/container";
import {
  CATEGORY_LABELS,
  OPPORTUNITY_CATEGORIES,
  type OpportunityCategory,
  type PublicOpportunity,
} from "@/features/opportunities/model";
import { OpportunityCard } from "@/features/opportunities/opportunity-card";
import {
  getProfileCompleteness,
  hasRequiredAcademicFields,
  type StudentProfile,
} from "./demo/model";
import { useStudentDemo } from "./demo/provider";
import { recommendOpportunities } from "./demo/recommendations";
import { StudentBookmarkButton } from "./student-bookmark-button";

function ProfileSummary({ profile }: { profile: StudentProfile }) {
  const { displayName, university, educationLevel, major, semesterRange, interests, preferredCategories } = profile;
  const completeness = getProfileCompleteness(profile);
  const filledInterests = interests.filter((interest) => interest.trim());
  const academicDetails = [
    { label: "Kampus", value: university.trim() },
    { label: "Jenjang", value: educationLevel },
    { label: "Jurusan", value: major.trim() },
    { label: "Semester", value: semesterRange },
  ];
  const missing = [
    ...academicDetails.filter(({ value }) => !value).map(({ label }) => label.toLowerCase()),
    filledInterests.length === 0 ? "minat" : "",
    preferredCategories.length === 0 ? "jenis peluang" : "",
  ].filter(Boolean);
  const initials = displayName.trim().split(/\s+/).slice(0, 2).map((word) => word.charAt(0)).join("").toUpperCase();

  return (
    <section aria-labelledby="top-picks-title" className="border-b border-border bg-surface-hero">
      <Container className="py-8 md:py-12">
        <Card className="relative isolate grid gap-6 p-5 md:p-7 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,20rem)] lg:gap-8">
          <span
            aria-hidden="true"
            className="absolute top-0 left-5 -z-10 h-1 w-24 -skew-x-12 rounded-full bg-primary md:left-7"
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full bg-match-surface font-heading text-lg font-bold md:size-14">
                {initials}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-muted-foreground">Top Picks · Demo mahasiswa</p>
                <h1 id="top-picks-title" className="text-section-mobile leading-tight font-bold wrap-anywhere md:text-section">
                  Halo, {displayName}!
                </h1>
              </div>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground md:text-base">
              Tinjau data profil contoh dan minat yang dipakai di demo ini.
            </p>
            <dl aria-label="Ringkasan profil" className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
              {academicDetails.map(({ label, value }) => (
                <div key={label} className="min-w-0 rounded-control bg-surface-hero px-3 py-2">
                  <dt className="text-xs font-semibold text-muted-foreground">{label}</dt>
                  <dd className="text-sm font-semibold wrap-anywhere">{value || "Belum diisi"}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <p className="text-sm font-semibold">Minat</p>
              {filledInterests.length ? filledInterests.map((interest) => (
                <Badge key={interest} className="max-w-full wrap-anywhere">{interest}</Badge>
              )) : <p className="text-sm text-muted-foreground">Belum diisi</p>}
            </div>
          </div>
          <div className="self-stretch rounded-card bg-match-surface p-4 md:p-5">
            <h2 className="text-lg font-bold">Kelengkapan profil</h2>
            <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-3">
              <span className="text-xl font-bold">{completeness.percent}%</span>
              <span className="text-sm text-muted-foreground">{completeness.completed} dari {completeness.total} bagian</span>
            </div>
            <progress
              aria-label="Kelengkapan profil"
              max={100}
              value={completeness.percent}
              className="mt-2 block h-2 w-full appearance-none overflow-hidden rounded-full bg-border [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-border [&::-webkit-progress-value]:bg-primary"
            />
            {missing.length > 0 && (
              <p className="mt-3 text-sm text-muted-foreground">Belum diisi: {missing.join(", ")}.</p>
            )}
            {!hasRequiredAcademicFields(profile) && (
              <p className="mt-3 text-sm font-semibold">Lengkapi jenjang, jurusan, dan semester untuk melihat rekomendasi.</p>
            )}
            <ButtonLink href="/profile" className="mt-4 w-full">
              Perbarui Minat &amp; Data
            </ButtonLink>
          </div>
        </Card>
      </Container>
    </section>
  );
}

export function TopPicks({ opportunities, now }: { opportunities: PublicOpportunity[]; now: number }) {
  const { profile, savedIds } = useStudentDemo();
  const [category, setCategory] = useState<OpportunityCategory | "all">("all");
  const ready = hasRequiredAcademicFields(profile);
  const recommendations = recommendOpportunities(opportunities, profile, now);
  const isPersonalized = ready && recommendations.some(({ reason }) => Boolean(reason));
  const visible = recommendations.filter(({ opportunity }) => category === "all" || opportunity.category === category);
  const savedCount = opportunities.filter(({ id }) => savedIds.includes(id)).length;

  return (
    <>
      <ProfileSummary profile={profile} />
      <Container className="py-8 md:py-12">
        <section aria-labelledby="top-picks-recommendations">
          <h2 id="top-picks-recommendations" className="text-section-mobile leading-tight font-bold md:text-section">
            {isPersonalized ? "Rekomendasi peluang" : "Peluang terbuka"}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground md:text-base">
            {isPersonalized
              ? "Rekomendasi demo diurutkan menurut minat dan jenis peluang pilihanmu. Lihat alasan pada kartu yang cocok."
              : "Peluang contoh berikut tersedia untuk dijelajahi tanpa rekomendasi personal."}
          </p>
          <div role="group" aria-label="Filter kategori rekomendasi" className="mt-5 flex flex-wrap gap-2">
            <Chip pressed={category === "all"} onClick={() => setCategory("all")}>
              {isPersonalized ? "Semua rekomendasi" : "Semua peluang"}
            </Chip>
            {OPPORTUNITY_CATEGORIES.map((value) => (
              <Chip key={value} pressed={category === value} onClick={() => setCategory(value)}>
                {CATEGORY_LABELS[value]}
              </Chip>
            ))}
          </div>
          <p role="status" className="mt-4 text-sm font-semibold text-muted-foreground">{visible.length} peluang</p>
          {visible.length ? (
            <ul
              role="list"
              aria-label={isPersonalized ? "Daftar rekomendasi" : "Daftar peluang terbuka"}
              className="opportunity-card-grid mt-4 grid min-w-0 gap-6 md:grid-cols-2 lg:grid-cols-3"
            >
              {visible.map(({ opportunity, reason }) => (
                <li key={opportunity.id} className="min-w-0">
                  <OpportunityCard
                    opportunity={opportunity}
                    now={now}
                    recommendation={ready ? reason : undefined}
                    bookmark={<StudentBookmarkButton id={opportunity.id} title={opportunity.title} />}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <Card className="mt-4 space-y-2 py-8 text-center">
              <h3 className="text-lg font-bold">Belum ada peluang untuk kategori ini</h3>
              <p className="text-sm text-muted-foreground">Pilih kategori lain atau jelajahi katalog peluang.</p>
              <ButtonLink href="/" variant="secondary" className="mt-2">Kembali ke Jelajahi</ButtonLink>
            </Card>
          )}
        </section>
        <section aria-labelledby="top-picks-saved" className="mt-8 md:mt-12">
          <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
              <h2 id="top-picks-saved" className="text-xl font-bold">Peluang tersimpan</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {savedCount > 0 ? `${savedCount} peluang tersimpan di perangkat ini.` : "Belum ada peluang yang kamu simpan."}
              </p>
            </div>
            <ButtonLink href="/saved" variant="secondary">Lihat peluang tersimpan</ButtonLink>
          </Card>
        </section>
      </Container>
    </>
  );
}
