"use client";

import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { CATEGORY_LABELS, OPPORTUNITY_CATEGORIES } from "@/features/opportunities/model";
import type { OperationDemoAuditEvent } from "./operation-demo-store";
import { useOperationDemo } from "./use-operation-demo";

const auditHref = "/operation/demo/audit-trail";
const actionLabels = {
  "create-draft": "Tambah draf",
  "update-draft": "Perbarui draf",
  publish: "Terbitkan peluang",
  edit: "Edit peluang",
  hide: "Sembunyikan peluang",
  unhide: "Tampilkan peluang",
  delete: "Hapus peluang",
} satisfies Record<OperationDemoAuditEvent["action"], string>;
const jakartaDateTime = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Jakarta",
});

function AuditTime({ value }: { value: string }) {
  return <time dateTime={value} className="text-sm text-muted-foreground">{jakartaDateTime.format(new Date(value))} WIB</time>;
}

function AuditEntry({ entry }: { entry: OperationDemoAuditEvent }) {
  const action = actionLabels[entry.action];
  const changed = entry.changes.map(({ label }) => label);
  const remaining = changed.length - 3;

  return (
    <div className="grid min-w-0 items-start gap-x-4 gap-y-2 px-4 py-3 sm:grid-cols-[minmax(0,1fr)_auto] xl:grid-cols-[minmax(0,1fr)_minmax(10rem,auto)_auto]">
      <div className="min-w-0 space-y-1.5">
        <h2 className="text-lg leading-tight font-bold wrap-anywhere">{entry.title.trim() || "Peluang tanpa judul"}</h2>
        <p className="text-sm font-semibold wrap-anywhere">{action} · #{entry.opportunityId}</p>
        <p className="text-sm leading-relaxed text-muted-foreground wrap-anywhere">
          {changed.length
            ? <>Perubahan pada {changed.slice(0, 3).join(", ")}{remaining > 0 ? ` dan ${remaining} bidang lainnya` : ""}.</>
            : "Belum ada perbedaan nilai yang tercatat."}
        </p>
      </div>
      <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5 sm:col-start-1 xl:col-start-2 xl:row-start-1 xl:flex-col xl:items-start">
        <Badge variant={entry.category}>{CATEGORY_LABELS[entry.category]}</Badge>
        <AuditTime value={entry.at} />
      </div>
      <Link
        href={`${auditHref}/${encodeURIComponent(entry.id)}`}
        aria-label={`Lihat detail ${action} #${entry.opportunityId}`}
        className="inline-flex min-h-11 w-fit items-center rounded-control px-2.5 text-sm font-semibold text-secondary underline-offset-4 hover:bg-surface-hero hover:underline focus-visible:underline max-sm:-ms-2.5 sm:col-start-2 sm:row-start-1 xl:col-start-3"
      >
        Lihat detail
      </Link>
    </div>
  );
}

export function OperationAuditTrail() {
  const { audit, state } = useOperationDemo();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [action, setAction] = useState("");
  const [day, setDay] = useState("");
  const search = query.trim().toLowerCase();
  const start = day ? Date.parse(`${day}T00:00:00+07:00`) : -Infinity;
  const end = day ? Date.parse(`${day}T23:59:59.999+07:00`) : Infinity;
  const matches = audit.filter((entry) => (
    `${entry.title} #${entry.opportunityId}`.toLowerCase().includes(search) &&
    (!category || entry.category === category) && (!action || entry.action === action) &&
    Date.parse(entry.at) >= start && Date.parse(entry.at) <= end
  ));

  return (
    <div className="space-y-4">
      <header className="space-y-1.5 border-b border-border pb-4">
        <h1 className="text-section-mobile leading-tight font-bold md:text-[2rem]">Audit Trail Demo</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">Riwayat mencatat tindakan demo di peramban ini. Perubahan pada penyimpanan peramban dapat mengubah atau menghapus riwayat.</p>
      </header>
      {state === "loading" ? <p role="status">Memuat riwayat demo…</p> : null}
      {state === "unavailable" ? <p role="alert">Riwayat demo tidak dapat diakses di peramban ini.</p> : null}
      {state === "ready" && (audit.length ? (
        <>
          <Card role="search" aria-label="Filter riwayat demo" className="grid min-w-0 grid-cols-2 items-start gap-3 xl:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))]">
            <Input label="Cari judul atau ID" type="search" value={query} onChange={(event) => setQuery(event.currentTarget.value)} />
            <Select label="Kategori" value={category} onChange={(event) => setCategory(event.currentTarget.value)}>
              <option value="">Semua kategori</option>
              {OPPORTUNITY_CATEGORIES.map((value) => <option key={value} value={value}>{CATEGORY_LABELS[value]}</option>)}
            </Select>
            <Select label="Tindakan" value={action} onChange={(event) => setAction(event.currentTarget.value)}>
              <option value="">Semua tindakan</option>
              {Object.entries(actionLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </Select>
            <Input label="Tanggal (WIB)" type="date" value={day} onChange={(event) => setDay(event.currentTarget.value)} />
          </Card>
          <p className="text-sm font-semibold text-muted-foreground" role="status">{matches.length} tindakan demo</p>
          {matches.length ? (
            <ul role="list" aria-label="Riwayat tindakan demo" className="divide-y divide-border rounded-card border border-border bg-surface">
              {matches.map((entry) => <li key={entry.id}><AuditEntry entry={entry} /></li>)}
            </ul>
          ) : <Card><p className="text-sm text-muted-foreground">Tidak ada tindakan demo yang cocok dengan filter.</p></Card>}
        </>
      ) : <Card><p className="text-sm text-muted-foreground">Belum ada tindakan yang tercatat. Riwayat akan muncul setelah peluang demo disimpan atau dikelola.</p></Card>)}
    </div>
  );
}

export function OperationAuditDetail({ id }: { id: string }) {
  const { audit, state } = useOperationDemo();
  const entry = audit.find((record) => record.id === id);

  return (
    <div className="space-y-4">
      <nav aria-label="Jejak navigasi Operation" className="flex flex-wrap items-center gap-x-2 text-sm">
        <Link href={auditHref} className="inline-flex min-h-10 items-center rounded-control font-semibold text-secondary underline underline-offset-4">Kembali ke Audit Trail</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page" className="text-muted-foreground">Detail perubahan</span>
      </nav>
      <div className="space-y-3 border-b border-border pb-4">
        <h1 className="text-section-mobile leading-tight font-bold md:text-[2rem]">Detail Perubahan Demo</h1>
        {state === "loading" ? <p role="status">Memuat detail demo…</p> : null}
        {state === "unavailable" ? <p role="alert">Riwayat demo tidak dapat diakses di peramban ini.</p> : null}
        {state === "ready" && !entry ? <p>Entri riwayat tidak ditemukan di peramban ini.</p> : null}
        {entry && (
          <>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <Badge variant={entry.category}>{CATEGORY_LABELS[entry.category]}</Badge>
              <AuditTime value={entry.at} />
            </div>
            <p className="font-bold wrap-anywhere">{entry.title.trim() || "Peluang tanpa judul"}</p>
            <p className="text-sm wrap-anywhere">{actionLabels[entry.action]} · #{entry.opportunityId}</p>
            <p className="text-sm text-muted-foreground">Catatan ini tersimpan di peramban.</p>
          </>
        )}
      </div>
      {entry && (
        <section aria-labelledby="audit-values" className="space-y-3">
          <h2 id="audit-values" className="text-xl font-bold">Nilai sebelum dan sesudah</h2>
          {entry.changes.length ? (
            <ul role="list" className="space-y-3">
              {entry.changes.map(({ label, before, after }) => (
                <li key={label}>
                  <Card className="space-y-3">
                    <h3 className="font-bold wrap-anywhere">{label}</h3>
                    <dl className="grid min-w-0 gap-3 sm:grid-cols-2">
                      <div className="min-w-0 rounded-control bg-surface-hero p-3">
                        <dt className="text-sm font-semibold text-muted-foreground">Sebelum</dt>
                        <dd className="mt-1 text-sm wrap-anywhere whitespace-pre-wrap">{before || "Kosong"}</dd>
                      </div>
                      <div className="min-w-0 rounded-control bg-surface-hero p-3">
                        <dt className="text-sm font-semibold text-muted-foreground">Sesudah</dt>
                        <dd className="mt-1 text-sm wrap-anywhere whitespace-pre-wrap">{after || "Kosong"}</dd>
                      </div>
                    </dl>
                  </Card>
                </li>
              ))}
            </ul>
          ) : <Card><p>Belum ada perbedaan nilai yang tercatat.</p></Card>}
        </section>
      )}
    </div>
  );
}
