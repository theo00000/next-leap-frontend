"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { Opportunity } from "@/features/opportunities/model";
import { useStudentDemo } from "./demo/provider";
import { evaluateDemoQualification } from "./demo/qualification";
import { studentAccessHref } from "./student-links";

const statusLabels = {
  met: "Terpenuhi",
  "not-met": "Belum terpenuhi",
  unknown: "Belum dapat dinilai",
};

export function StudentQualification({ opportunity }: { opportunity: Opportunity }) {
  const { active, profile } = useStudentDemo();
  const criteria = active && opportunity.isDemo ? evaluateDemoQualification(opportunity, profile) : [];

  return (
    <Card className="bg-surface-hero">
      <section aria-labelledby="opportunity-qualification" className="space-y-3">
        <h2 id="opportunity-qualification" className="text-xl font-bold">Cek kualifikasi</h2>
        {active ? (
          <>
            <p className="text-sm text-muted-foreground">
              Cek kualifikasi demo membandingkan profil fiktif dengan kriteria yang tersedia. Keputusan kelayakan tetap pada penyelenggara.
            </p>
            {criteria.length ? (
              <ul className="divide-y divide-border rounded-control border border-border bg-surface">
                {criteria.map(({ label, status }) => (
                  <li key={label} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-3 py-2">
                    <span className="text-sm wrap-anywhere">{label}</span>
                    <Badge className={status === "not-met" ? "bg-match-surface text-foreground" : undefined}>
                      {statusLabels[status]}
                    </Badge>
                  </li>
                ))}
              </ul>
            ) : <p className="text-sm">Kriteria untuk cek demo belum tersedia.</p>}
            <Link href="/profile" className="inline-flex min-h-12 items-center text-sm font-semibold text-secondary underline">
              Perbarui profil demo
            </Link>
          </>
        ) : (
          <>
            <p>Masuk diperlukan untuk mengecek kualifikasi.</p>
            <Link href={studentAccessHref} className="inline-flex min-h-12 items-center font-semibold text-secondary underline">
              Masuk atau coba demo
            </Link>
          </>
        )}
      </section>
    </Card>
  );
}
