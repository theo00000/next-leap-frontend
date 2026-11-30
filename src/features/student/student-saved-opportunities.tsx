"use client";

import Link from "next/link";
import { useRef } from "react";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { CATEGORY_LABELS, type PublicOpportunity } from "@/features/opportunities/model";
import { OpportunityDeadline } from "@/features/opportunities/opportunity-summary";
import { getRegistrationState } from "@/features/opportunities/presentation";
import type { StudentProfile } from "./demo/model";
import { useStudentDemo } from "./demo/provider";
import { evaluateDemoQualification } from "./demo/qualification";

function SavedReadiness({ opportunity, profile }: { opportunity: PublicOpportunity; profile: StudentProfile }) {
  const criteria = evaluateDemoQualification(opportunity, profile);
  const groups = [
    {
      name: "Kurang kriteria",
      items: criteria.filter(({ status, kind }) => status === "not-met" && kind !== "document"),
    },
    {
      name: "Kurang dokumen",
      items: criteria.filter(({ status, kind }) => status === "not-met" && kind === "document"),
    },
    {
      name: "Dokumen belum terkonfirmasi",
      items: criteria.filter(({ status, kind }) => status === "unknown" && kind === "document"),
    },
    {
      name: "Kriteria belum diketahui",
      items: criteria.filter(({ status, kind }) => status === "unknown" && kind !== "document"),
    },
  ].filter(({ items }) => items.length > 0);

  return (
    <div className="min-w-0 space-y-2 rounded-control bg-surface-hero px-3 py-2.5">
      <h3 className="text-sm font-bold">Kesiapan pendaftaran</h3>
      {!criteria.length && <p className="text-sm text-muted-foreground">Belum ada data kriteria untuk menilai kesiapan.</p>}
      {criteria.length > 0 && groups.length === 0 && (
        <p className="text-sm text-muted-foreground">Kriteria yang tersedia terpenuhi.</p>
      )}
      {groups.length > 0 && (
        <dl className="space-y-2 text-sm">
          {groups.map(({ name, items }) => (
            <div key={name}>
              <dt className="font-semibold">{name}</dt>
              <dd className="text-muted-foreground wrap-anywhere">{items.map(({ label }) => label).join(", ")}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

export function StudentSavedOpportunities({ opportunities, now }: { opportunities: PublicOpportunity[]; now: number }) {
  const { profile, savedIds, removeSaved } = useStudentDemo();
  const heading = useRef<HTMLHeadingElement>(null);
  const removeButtons = useRef(new Map<string, HTMLButtonElement>());
  const saved = opportunities
    .filter(({ id }) => savedIds.includes(id))
    .map((opportunity) => ({ opportunity, registration: getRegistrationState(opportunity, now) }))
    .sort((first, second) => (
      Number(first.registration.status === "closed") - Number(second.registration.status === "closed") ||
      Date.parse(first.opportunity.registrationDeadline) - Date.parse(second.opportunity.registrationDeadline)
    ));

  function removeOpportunity(id: string, index: number) {
    const adjacent = saved[index + 1] ?? saved[index - 1];
    removeSaved(id);
    const nextButton = adjacent && removeButtons.current.get(adjacent.opportunity.id);
    (nextButton ?? heading.current)?.focus();
  }

  return (
    <>
      <section aria-labelledby="saved-opportunities-title" className="border-b border-border bg-surface-hero">
        <Container className="py-5 md:py-7">
          <div className="mx-auto max-w-4xl">
            <h1 ref={heading} id="saved-opportunities-title" tabIndex={-1} className="text-section-mobile leading-tight font-bold md:text-section">
              Peluang tersimpan
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">Daftar dan kesiapan contoh dari profil demo di perangkat ini.</p>
          </div>
        </Container>
      </section>
      <Container className="py-5 md:py-7">
        <div className="mx-auto max-w-4xl">
          <p role="status" className="mb-3 text-sm font-semibold text-muted-foreground tabular-nums">{saved.length} peluang tersimpan</p>
          {saved.length ? (
            <ul role="list" aria-label="Daftar peluang tersimpan" className="space-y-3">
              {saved.map(({ opportunity, registration }, index) => (
                <li key={opportunity.id}>
                  <article aria-labelledby={`saved-${opportunity.id}`}>
                    <Card className="grid items-start gap-3 p-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] md:gap-4 md:p-5">
                      <div className="min-w-0 space-y-2">
                        <div className="flex flex-wrap gap-2">
                          <Badge variant={opportunity.category}>{CATEGORY_LABELS[opportunity.category]}</Badge>
                          {registration.status === "urgent" && <Badge variant="deadline">{registration.deadlineLabel}</Badge>}
                          {registration.status === "closed" && <Badge variant="closed">{registration.deadlineLabel}</Badge>}
                          {registration.status === "upcoming" && <Badge>Belum dibuka</Badge>}
                          {registration.status === "open" && <Badge>Sisa {registration.daysRemaining} hari</Badge>}
                        </div>
                        <div className="space-y-1">
                          <h2 id={`saved-${opportunity.id}`} className="text-xl font-bold wrap-anywhere">
                            <Link href={`/opportunities/${encodeURIComponent(opportunity.id)}`} className="text-secondary underline-offset-4 hover:underline focus-visible:underline">
                              {opportunity.title}
                            </Link>
                          </h2>
                          <OpportunityDeadline deadline={opportunity.registrationDeadline} />
                        </div>
                      </div>
                      {registration.status !== "closed" && <SavedReadiness opportunity={opportunity} profile={profile} />}
                      <button
                        type="button"
                        ref={(element) => {
                          if (element) removeButtons.current.set(opportunity.id, element);
                          else removeButtons.current.delete(opportunity.id);
                        }}
                        aria-label={`Hapus ${opportunity.title} dari daftar tersimpan`}
                        onClick={() => removeOpportunity(opportunity.id, index)}
                        className="inline-flex min-h-10 items-center justify-self-start rounded-control px-2.5 text-sm font-semibold text-muted-foreground underline-offset-4 motion-safe:transition-colors hover:bg-surface-hero hover:text-secondary hover:underline focus-visible:text-secondary md:col-start-3"
                      >
                        Hapus
                      </button>
                    </Card>
                  </article>
                </li>
              ))}
            </ul>
          ) : (
            <Card className="space-y-3 py-8 text-center">
              <h2 className="text-xl font-bold">Belum ada peluang tersimpan</h2>
              <p className="text-sm text-muted-foreground">Simpan peluang dari Top Picks atau halaman detail.</p>
              <ButtonLink href="/top-picks">Lihat Top Picks</ButtonLink>
            </Card>
          )}
        </div>
      </Container>
    </>
  );
}
