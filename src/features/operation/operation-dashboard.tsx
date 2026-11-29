"use client";

import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CATEGORY_LABELS, OPPORTUNITY_CATEGORIES } from "@/features/opportunities/model";
import { formatDate, getDisplayPrice, getRegistrationState } from "@/features/opportunities/presentation";
import { validatePublication } from "./opportunity-draft";
import { getDemoPublication, type OperationDemoRecord } from "./operation-demo-store";
import { useOperationDemo } from "./use-operation-demo";

const pastThirtyDays = 30 * 24 * 60 * 60 * 1000;

function summarizeDashboard(records: readonly OperationDemoRecord[], now: number) {
  const rows = records.map((record) => {
    const opportunity = getDemoPublication(record);
    const registration = opportunity && getRegistrationState(opportunity, now);
    const nearDeadline = Boolean(registration && registration.status !== "closed" && registration.daysRemaining < 7);
    const incomplete = record.status === "draft" && (
      !record.posterSrc || Object.keys(validatePublication(record.draft)).length > 0
    );

    return {
      record,
      opportunity,
      nearDeadline,
      activeEarlyBird: opportunity && getDisplayPrice(opportunity, now)?.kind === "early-bird",
      incomplete,
      attention: incomplete || record.status === "needs-update",
      deadline: opportunity ? Date.parse(opportunity.registrationDeadline) : Infinity,
    };
  });

  function inPeriod(date: string) {
    const timestamp = Date.parse(date);
    return timestamp >= now - pastThirtyDays && timestamp <= now;
  }

  const published = rows.filter(({ opportunity }) => opportunity && inPeriod(opportunity.publishedAt));
  const drafts = rows.filter(({ record }) => record.status === "draft" && inPeriod(record.updatedAt));
  const priority = rows.filter(({ nearDeadline, attention }) => nearDeadline || attention).sort((first, second) => (
    Number(second.nearDeadline) - Number(first.nearDeadline) ||
    (first.nearDeadline && second.nearDeadline ? first.deadline - second.deadline : 0) ||
    Date.parse(second.record.updatedAt) - Date.parse(first.record.updatedAt)
  ));

  return {
    published,
    drafts: drafts.length,
    completeDrafts: drafts.filter(({ incomplete }) => !incomplete).length,
    nearDeadline: rows.filter((row) => row.nearDeadline).length,
    activeEarlyBird: rows.filter((row) => row.activeEarlyBird).length,
    attention: rows.filter((row) => row.attention).length,
    priority,
  };
}

export function OperationDashboard() {
  const { records, state, audit } = useOperationDemo();
  const [openedAt] = useState(Date.now);
  const now = records.reduce((latest, record) => Math.max(latest, Date.parse(record.updatedAt)), openedAt);
  const summary = summarizeDashboard(records, now);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-section-mobile leading-tight font-bold md:text-section">Dashboard Operation</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Ringkasan peluang fiktif dari data yang tersimpan di peramban ini.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/operation/demo/input">Input peluang</ButtonLink>
          <ButtonLink href="/demo-catalog" variant="secondary">Katalog demo mahasiswa</ButtonLink>
        </div>
      </div>

      {state === "loading" && <p role="status">Memuat data demo…</p>}
      {state === "unavailable" && <p role="alert">Data demo tidak dapat diakses di peramban ini.</p>}
      {state === "ready" && (
        <>
          <section aria-labelledby="operation-dashboard-summary" className="space-y-3">
            <h2 id="operation-dashboard-summary" className="text-card-title font-bold">Ringkasan demo</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Peluang terbit dan draf diperbarui dihitung untuk 30 hari terakhir. Tenggat, early bird, dan peluang yang perlu perhatian mengikuti kondisi saat ini.
            </p>
            <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              <Card>
                <dt className="text-sm font-semibold">Peluang terbit</dt>
                <dd className="mt-1 text-card-title font-bold">{summary.published.length}</dd>
                <dd className="mt-2">
                  <ul role="list" className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-muted-foreground">
                    {OPPORTUNITY_CATEGORIES.map((category) => (
                      <li key={category}>{CATEGORY_LABELS[category]} {summary.published.filter(({ record }) => record.draft.category === category).length}</li>
                    ))}
                  </ul>
                </dd>
              </Card>
              <Card>
                <dt className="text-sm font-semibold">Draf diperbarui</dt>
                <dd className="mt-1 text-card-title font-bold">{summary.drafts}</dd>
                <dd className="mt-2 text-sm text-muted-foreground">{summary.completeDrafts} lengkap untuk terbit demo</dd>
              </Card>
              {([
                ["Tenggat kurang dari 7 hari", summary.nearDeadline],
                ["Early bird aktif", summary.activeEarlyBird],
                ["Peluang perlu perhatian", summary.attention],
              ] as const).map(([label, total]) => (
                <Card key={label}>
                  <dt className="text-sm font-semibold">{label}</dt>
                  <dd className="mt-1 text-card-title font-bold">{total}</dd>
                </Card>
              ))}
            </dl>
          </section>

          <section aria-labelledby="operation-dashboard-priority" className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-x-4">
              <h2 id="operation-dashboard-priority" className="text-card-title font-bold">Daftar prioritas</h2>
              <Link href="/operation/demo/opportunities" className="inline-flex min-h-11 items-center text-sm font-semibold text-secondary underline">
                Kelola semua peluang
              </Link>
            </div>
            {summary.priority.length ? (
              <ul role="list" className="space-y-2">
                {summary.priority.map(({ record, nearDeadline, incomplete, opportunity }) => {
                  const id = encodeURIComponent(record.id);
                  const title = record.draft.title.trim() || "Peluang tanpa judul";
                  const latestLog = audit.find(({ opportunityId }) => opportunityId === record.id);

                  return (
                    <li key={record.id}>
                      <Card className="flex flex-wrap justify-between gap-x-4 gap-y-1">
                        <div className="min-w-0 space-y-1">
                          <h3 className="font-bold wrap-anywhere">{title}</h3>
                          <p className="text-sm text-muted-foreground wrap-anywhere">{record.id} · {CATEGORY_LABELS[record.draft.category]}</p>
                          <div className="flex flex-wrap items-center gap-2 text-sm">
                            {nearDeadline && opportunity && (
                              <>
                                <Badge variant="deadline">Tenggat dekat</Badge>
                                <time dateTime={opportunity.registrationDeadline} className="text-muted-foreground">{formatDate(opportunity.registrationDeadline)}</time>
                              </>
                            )}
                            {incomplete && <Badge>Draf belum lengkap</Badge>}
                            {record.status === "needs-update" && <Badge>Perlu Update</Badge>}
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-x-4 text-sm">
                          <Link href={`/operation/demo/input/${id}`} aria-label={`Kelola ${title}`} className="inline-flex min-h-11 items-center font-semibold text-secondary underline">
                            Kelola
                          </Link>
                          {latestLog && (
                            <Link href={`/operation/demo/audit-trail/${encodeURIComponent(latestLog.id)}`} aria-label={`Cek log ${title}`} className="inline-flex min-h-11 items-center font-semibold text-secondary underline">
                              Cek log
                            </Link>
                          )}
                        </div>
                      </Card>
                    </li>
                  );
                })}
              </ul>
            ) : <Card><p className="text-sm text-muted-foreground">Belum ada peluang prioritas di demo ini.</p></Card>}
          </section>
        </>
      )}
    </div>
  );
}
