"use client";

import Link from "next/link";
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
import { formatDate, getRegistrationState } from "@/features/opportunities/presentation";
import {
  getProfileCompleteness,
  hasRequiredAcademicFields,
  type StudentProfile,
} from "./demo/model";
import { useStudentDemo } from "./demo/provider";
import { recommendOpportunities } from "./demo/recommendations";
import { StudentBookmarkButton } from "./student-bookmark-button";
import { StudentIcon } from "./student-icon";

const categoryIconColor = {
  competition: "text-primary-shadow",
  scholarship: "text-secondary",
  upskilling: "text-aqua",
} satisfies Record<OpportunityCategory, string>;

function ProfileSummary({ profile, description }: { profile: StudentProfile; description: string }) {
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
  const studyProgram = [educationLevel, major.trim()].filter(Boolean).join(" ");
  const programAndSemester = [studyProgram, semesterRange].filter(Boolean).join(" · ");

  return (
    <section aria-labelledby="top-picks-title">
      <Container className="pt-5 md:pt-8">
        <Card className="relative grid gap-4 overflow-hidden p-4 pt-6 md:grid-cols-[minmax(0,1fr)_minmax(15rem,17.5rem)] md:items-center md:gap-6 md:p-7 lg:p-8">
          <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-linear-to-r from-secondary/40 via-primary to-aqua/80" />
          <div className="min-w-0">
            <div className="flex items-start gap-3 sm:gap-4">
              <span aria-hidden="true" className="mt-0.5 grid size-11 shrink-0 place-items-center rounded-full border-2 border-primary/35 bg-match-surface font-heading font-bold sm:size-16 sm:text-xl">
                {initials}
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-muted-foreground">Top Picks · Demo mahasiswa</p>
                <h1 id="top-picks-title" className="mt-0.5 text-card-title leading-tight font-bold wrap-anywhere">
                  Halo, {displayName}!
                </h1>
                <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted-foreground">{description}</p>
              </div>
            </div>
            <div className="mt-3 min-w-0 sm:ps-20">
              <dl aria-label="Ringkasan profil" className="flex flex-wrap gap-2">
                <div className="min-w-0 max-w-full rounded-control bg-secondary/10 px-2.5 py-1.5">
                  <dt className="sr-only">Kampus</dt>
                  <dd className="flex min-w-0 items-center gap-1.5 text-xs font-semibold">
                    <StudentIcon name="scholarship" className="text-secondary" />
                    <span className="wrap-anywhere">{university.trim() || "Belum diisi"}</span>
                  </dd>
                </div>
                <div className="min-w-0 max-w-full rounded-control bg-secondary/10 px-2.5 py-1.5">
                  <dt className="sr-only">Jenjang, jurusan, dan semester</dt>
                  <dd className="flex min-w-0 items-center gap-1.5 text-xs font-semibold">
                    <StudentIcon name="book" className="text-primary-shadow" />
                    <span className="wrap-anywhere">{programAndSemester || "Belum diisi"}</span>
                  </dd>
                </div>
              </dl>
              <div className="mt-2.5 flex flex-wrap items-center gap-x-1.5 gap-y-1">
                <p className="me-0.5 inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                  <StudentIcon name="interests" className="text-primary-shadow" />
                  Minat
                </p>
                {filledInterests.length ? filledInterests.map((interest) => (
                  <Badge key={interest} className="max-w-full border border-border bg-surface! px-2.5 wrap-anywhere text-foreground!">{interest}</Badge>
                )) : <p className="text-sm text-muted-foreground">Belum diisi</p>}
              </div>
            </div>
          </div>
          <div className="rounded-primary border border-border bg-surface-hero p-3 sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-x-2">
              <h2 className="text-xs font-bold tracking-wide text-muted-foreground uppercase">Kelengkapan profil</h2>
              <span className="text-xl font-bold text-primary-shadow tabular-nums">{completeness.percent}%</span>
            </div>
            <progress
              aria-label="Kelengkapan profil"
              aria-valuetext={`${completeness.completed} dari ${completeness.total} bagian terisi`}
              max={100}
              value={completeness.percent}
              className="mt-1.5 block h-2 w-full appearance-none overflow-hidden rounded-full bg-secondary/15 [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-secondary/15 [&::-webkit-progress-value]:bg-primary"
            />
            <p className="mt-1.5 text-xs text-muted-foreground">{completeness.completed} dari {completeness.total} bagian</p>
            {missing.length > 0 && (
              <p className="mt-2 text-sm text-muted-foreground">Belum diisi: {missing.join(", ")}.</p>
            )}
            {!hasRequiredAcademicFields(profile) && (
              <p className="mt-2 text-sm font-semibold">Lengkapi jenjang, jurusan, dan semester untuk melihat rekomendasi.</p>
            )}
            <ButtonLink href="/profile" className="mt-2.5 w-full px-3! text-sm!">
              Perbarui Minat &amp; Data
            </ButtonLink>
          </div>
        </Card>
      </Container>
    </section>
  );
}

function SavedSummary({ saved, now }: { saved: PublicOpportunity[]; now: number }) {
  return (
    <section aria-labelledby="top-picks-saved" className="mt-7 md:mt-12">
      <Card className="p-4 sm:p-5 md:p-7">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <div className="flex min-w-0 items-start gap-2.5">
            <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-control bg-match-surface text-secondary">
              <StudentIcon name="bookmark" />
            </span>
            <div className="min-w-0">
              <h2 id="top-picks-saved" className="text-xl leading-tight font-bold">Peluang tersimpan</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {saved.length > 0 ? `${saved.length} peluang tersimpan di perangkat ini.` : "Belum ada peluang yang kamu simpan."}
              </p>
            </div>
          </div>
          <Link href="/saved" className="inline-flex min-h-10 items-center gap-1.5 rounded-control text-sm font-bold text-secondary underline-offset-4 hover:underline focus-visible:underline">
            Lihat peluang tersimpan <span aria-hidden="true">→</span>
          </Link>
        </div>
        {saved.length > 0 && (
          <ul className="mt-4 grid gap-3 border-t border-border pt-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Ringkasan peluang tersimpan" role="list">
            {saved.slice(0, 3).map((opportunity) => {
              const { status, deadlineLabel } = getRegistrationState(opportunity, now);
              const statusLabel = status === "upcoming" ? "Belum dibuka" : status === "open" ? "Sedang dibuka" : deadlineLabel;
              const statusVariant = status === "urgent" ? "deadline" : status === "closed" ? "closed" : "neutral";

              return (
                <li key={opportunity.id} className="flex min-w-0 flex-col rounded-primary border border-border bg-surface-hero px-3 pt-3 sm:px-4 sm:pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant={opportunity.category} className="rounded-control!">{CATEGORY_LABELS[opportunity.category]}</Badge>
                    <Badge variant={statusVariant}>{statusLabel}</Badge>
                  </div>
                  <h3 className="mt-2 line-clamp-2 font-bold wrap-anywhere">{opportunity.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Tenggat <time dateTime={opportunity.registrationDeadline}>{formatDate(opportunity.registrationDeadline)}</time>
                  </p>
                  <div className="mt-auto pt-2">
                    <Link
                      href={`/opportunities/${encodeURIComponent(opportunity.id)}`}
                      className="flex min-h-10 items-center justify-end gap-1 border-t border-border text-sm font-semibold text-secondary underline-offset-4 hover:underline focus-visible:underline"
                      aria-label={`Buka peluang tersimpan ${opportunity.title}`}
                    >
                      Buka peluang <span aria-hidden="true">↗</span>
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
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
  const saved = opportunities.filter(({ id }) => savedIds.includes(id));
  const description = isPersonalized
    ? "Rekomendasi demo diurutkan menurut minat dan jenis peluang pilihanmu. Lihat alasan pada kartu yang cocok."
    : "Peluang contoh berikut tersedia untuk dijelajahi tanpa rekomendasi personal.";

  return (
    <div className="bg-surface-hero">
      <ProfileSummary profile={profile} description={description} />
      <Container className="pt-7 pb-9 md:pt-10 md:pb-14">
        <section aria-labelledby="top-picks-recommendations">
          <h2 id="top-picks-recommendations" className="flex items-center gap-2.5 text-card-title leading-tight font-bold md:text-section">
            <span className="grid size-8 shrink-0 place-items-center rounded-control bg-secondary/15 text-secondary">
              <StudentIcon name="top-picks" />
            </span>
            {isPersonalized ? "Top Picks Untukmu" : "Peluang terbuka"}
          </h2>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-5 gap-y-2 md:mt-5">
            <div role="group" aria-label="Filter kategori rekomendasi" className="flex flex-wrap gap-1.5 sm:gap-2">
              <Chip pressed={category === "all"} onClick={() => setCategory("all")} className="rounded-primary! px-3! sm:px-4!">
                <StudentIcon name="top-picks" />
                {isPersonalized ? "Semua rekomendasi" : "Semua peluang"}
              </Chip>
              {OPPORTUNITY_CATEGORIES.map((value) => (
                <Chip key={value} pressed={category === value} onClick={() => setCategory(value)} className="rounded-primary! px-3! sm:px-4!">
                  <StudentIcon name={value} className={category === value ? undefined : categoryIconColor[value]} />
                  {CATEGORY_LABELS[value]}
                </Chip>
              ))}
            </div>
            <p role="status" className="text-sm font-semibold text-muted-foreground tabular-nums">{visible.length} peluang</p>
          </div>
          {visible.length ? (
            <ul
              role="list"
              aria-label={isPersonalized ? "Daftar rekomendasi" : "Daftar peluang terbuka"}
              className="opportunity-card-grid mt-4 grid min-w-0 gap-4 sm:gap-5 md:grid-cols-2 lg:mt-6 lg:grid-cols-3 lg:gap-x-8"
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
        <SavedSummary saved={saved} now={now} />
      </Container>
    </div>
  );
}
