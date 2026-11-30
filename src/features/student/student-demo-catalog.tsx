"use client";

import { useState } from "react";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Chip } from "@/components/ui/chip";
import { Container } from "@/components/ui/container";
import { getStudentDemoCatalog } from "@/features/operation/operation-demo-store";
import { useOperationDemo } from "@/features/operation/use-operation-demo";
import { CATEGORY_LABELS, OPPORTUNITY_CATEGORIES, type OpportunityCategory } from "@/features/opportunities/model";
import { OpportunityCard } from "@/features/opportunities/opportunity-card";
import { getRegistrationState } from "@/features/opportunities/presentation";

export function StudentDemoCatalog() {
  const { records, state } = useOperationDemo();
  const [mountedAt] = useState(Date.now);
  const [category, setCategory] = useState<OpportunityCategory | "all">("all");
  const [includeClosed, setIncludeClosed] = useState(false);
  // A record created in another tab can arrive after this page mounted.
  const now = records.reduce((latest, record) => Math.max(latest, Date.parse(record.updatedAt)), mountedAt);
  const opportunities = getStudentDemoCatalog(records, now).filter((opportunity) => (
    (category === "all" || category === opportunity.category) &&
    (includeClosed || getRegistrationState(opportunity, now).status !== "closed")
  ));

  return (
    <>
      <div className="border-b border-border bg-surface-hero">
        <Container className="py-6 md:py-10">
          <h1 className="text-section-mobile font-bold md:text-section">Katalog demo mahasiswa</h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground md:text-base">
            Lihat peluang fiktif yang diterbitkan lewat demo Operation di browser ini. Peluang demo tidak menyediakan pendaftaran.
          </p>
        </Container>
      </div>
      <Container className="space-y-4 py-6 md:py-8">
        {state === "loading" && <p role="status">Memuat katalog demo…</p>}
        {state === "unavailable" && <p role="alert">Katalog demo tidak dapat dibaca di browser ini.</p>}
        {state === "ready" && (
          <>
            <div role="group" aria-label="Kategori katalog demo" className="flex flex-wrap items-center gap-2">
              <Chip pressed={category === "all"} onClick={() => setCategory("all")}>Semua kategori</Chip>
              {OPPORTUNITY_CATEGORIES.map((value) => (
                <Chip key={value} pressed={category === value} onClick={() => setCategory(value)}>{CATEGORY_LABELS[value]}</Chip>
              ))}
            </div>
            <Checkbox label="Sertakan peluang yang sudah ditutup" checked={includeClosed} onChange={(event) => setIncludeClosed(event.currentTarget.checked)} />
            <p role="status" className="text-sm font-semibold text-muted-foreground">{opportunities.length} peluang demo</p>
            {opportunities.length ? (
              <ul role="list" aria-label="Peluang terbit dari demo Operation" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {opportunities.map((opportunity) => (
                  <li key={opportunity.id} className="min-w-0 space-y-2">
                    <OpportunityCard opportunity={opportunity} now={now} mode="preview" />
                    <details className="rounded-control border border-border px-4 text-sm">
                      <summary className="min-h-12 cursor-pointer py-3 font-semibold">Tentang {opportunity.title}</summary>
                      <p className="pb-3 leading-relaxed whitespace-pre-line wrap-anywhere">{opportunity.description}</p>
                      {opportunity.requirements?.length ? (
                        <ul className="list-disc space-y-1 pb-4 ps-5 text-muted-foreground">
                          {opportunity.requirements.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}
                        </ul>
                      ) : null}
                    </details>
                  </li>
                ))}
              </ul>
            ) : (
              <Card className="space-y-3 py-8 text-center">
                <h2 className="text-xl font-bold">Belum ada peluang demo yang sesuai</h2>
                <p className="text-sm text-muted-foreground">Peluang akan muncul setelah diterbitkan dari demo Operation di browser ini.</p>
                <ButtonLink href="/top-picks" variant="secondary">Kembali ke Top Picks</ButtonLink>
              </Card>
            )}
          </>
        )}
      </Container>
    </>
  );
}
