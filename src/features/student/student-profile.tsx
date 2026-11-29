"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { CATEGORY_LABELS } from "@/features/opportunities/model";
import { useStudentDemo } from "./demo/provider";
import { StudentProfileForm } from "./student-profile-form";

const gpaFormatter = new Intl.NumberFormat("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 20 });

export function StudentProfileReview() {
  const { profile, saveProfile } = useStudentDemo();
  const [editing, setEditing] = useState(false);
  const [updated, setUpdated] = useState(false);
  const enteredEdit = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!editing && enteredEdit.current) heading.current?.focus();
  }, [editing]);

  if (editing) {
    return (
      <StudentProfileForm
        initialProfile={profile}
        mode="profile"
        onCancel={() => setEditing(false)}
        onSave={(nextProfile) => {
          saveProfile(nextProfile);
          setUpdated(true);
          setEditing(false);
        }}
      />
    );
  }

  const academic = [
    { label: "Asal perguruan tinggi", value: profile.university },
    { label: "Jenjang", value: profile.educationLevel },
    { label: "Jurusan atau program studi", value: profile.major },
    { label: "Semester", value: profile.semesterRange },
    { label: "IPK", value: profile.gpa === null ? "" : gpaFormatter.format(profile.gpa) },
  ];

  return (
    <>
      <div className="border-b border-border bg-surface-hero">
        <Container className="py-5 md:py-7">
          <div className="mx-auto flex max-w-4xl flex-wrap items-start justify-between gap-3 sm:gap-4">
            <div className="min-w-0">
              <h1 ref={heading} tabIndex={-1} className="text-section-mobile leading-tight font-bold md:text-section">
                Profil demo
              </h1>
              <p className="mt-1 font-semibold wrap-anywhere">{profile.displayName}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                Gunakan data fiktif. Perubahan profil demo disimpan di browser ini.
              </p>
            </div>
            <Button className="px-4! text-sm!" onClick={() => {
              enteredEdit.current = true;
              setUpdated(false);
              setEditing(true);
            }}>
              Edit profil
            </Button>
          </div>
        </Container>
      </div>
      <Container className="py-5 md:py-7">
        <div className="mx-auto max-w-4xl space-y-4">
          {updated && <p role="status" className="rounded-control bg-match-surface px-4 py-3 text-sm font-semibold">Profil demo diperbarui.</p>}
          <div className="grid items-start gap-4 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
            <Card className="space-y-3 p-4 sm:p-5">
              <h2 className="text-xl font-bold">Informasi akademik</h2>
              <dl className="grid min-w-0 gap-2 sm:grid-cols-2">
                {academic.map(({ label, value }) => (
                  <div key={label} className="min-w-0 rounded-control bg-surface-hero px-3 py-2">
                    <dt className="text-sm text-muted-foreground">{label}</dt>
                    <dd className="text-sm font-semibold wrap-anywhere">{value || "Belum diisi"}</dd>
                  </div>
                ))}
              </dl>
            </Card>
            <Card className="space-y-3 p-4 sm:p-5">
              <h2 className="text-xl font-bold">Preferensi peluang</h2>
              <dl className="space-y-3">
                <div>
                  <dt className="text-sm font-semibold">Fokus minat</dt>
                  <dd className="mt-1.5 flex flex-wrap gap-1.5 text-sm text-muted-foreground">
                    {profile.interests.length ? profile.interests.map((interest) => (
                      <Badge key={interest} className="max-w-full wrap-anywhere">{interest}</Badge>
                    )) : "Belum dipilih"}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-semibold">Jenis peluang</dt>
                  <dd className="mt-1.5 flex flex-wrap gap-1.5 text-sm text-muted-foreground">
                    {profile.preferredCategories.length ? profile.preferredCategories.map((category) => (
                      <Badge key={category} variant={category}>{CATEGORY_LABELS[category]}</Badge>
                    )) : "Belum dipilih"}
                  </dd>
                </div>
              </dl>
            </Card>
          </div>
          <Link href="/top-picks" className="inline-flex min-h-10 items-center rounded-control text-sm font-semibold text-secondary underline underline-offset-4">
            Kembali ke Top Picks
          </Link>
        </div>
      </Container>
    </>
  );
}
