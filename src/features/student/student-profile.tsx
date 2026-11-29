"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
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
        <Container className="py-8 md:py-12">
          <div className="mx-auto flex max-w-4xl flex-wrap items-start justify-between gap-4">
            <div>
              <h1 ref={heading} tabIndex={-1} className="text-section-mobile leading-tight font-bold md:text-section">
                Profil demo
              </h1>
              <p className="mt-2 text-lg font-semibold">{profile.displayName}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Gunakan data fiktif. Perubahan profil demo disimpan di browser ini.
              </p>
            </div>
            <Button onClick={() => {
              enteredEdit.current = true;
              setUpdated(false);
              setEditing(true);
            }}>
              Edit profil
            </Button>
          </div>
        </Container>
      </div>
      <Container className="py-8 md:py-10">
        <div className="mx-auto max-w-4xl space-y-5">
          {updated && <p role="status" className="rounded-control bg-match-surface p-4">Profil demo diperbarui.</p>}
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="space-y-4 p-5 sm:p-6">
              <h2 className="text-xl font-bold">Informasi akademik</h2>
              <dl className="grid min-w-0 gap-3">
                {academic.map(({ label, value }) => (
                  <div key={label}>
                    <dt className="text-sm text-muted-foreground">{label}</dt>
                    <dd className="font-semibold wrap-anywhere">{value || "Belum diisi"}</dd>
                  </div>
                ))}
              </dl>
            </Card>
            <Card className="space-y-4 p-5 sm:p-6">
              <h2 className="text-xl font-bold">Preferensi peluang</h2>
              <dl className="space-y-3">
                <div>
                  <dt className="text-sm text-muted-foreground">Fokus minat</dt>
                  <dd className="font-semibold wrap-anywhere">{profile.interests.join(", ") || "Belum dipilih"}</dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">Jenis peluang</dt>
                  <dd className="font-semibold">
                    {profile.preferredCategories.map((category) => CATEGORY_LABELS[category]).join(", ") || "Belum dipilih"}
                  </dd>
                </div>
              </dl>
            </Card>
          </div>
          <Link href="/top-picks" className="inline-flex min-h-12 items-center text-sm font-semibold text-secondary underline">
            Kembali ke Top Picks
          </Link>
        </div>
      </Container>
    </>
  );
}
