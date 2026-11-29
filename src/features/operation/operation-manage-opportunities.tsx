"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { CATEGORY_LABELS, OPPORTUNITY_CATEGORIES, type OpportunityCategory } from "@/features/opportunities/model";
import { formatDate, getRegistrationState } from "@/features/opportunities/presentation";
import { toPreviewOpportunity } from "./opportunity-draft";
import {
  manageOperationDemoOpportunity,
  operationDemoStatusLabels,
  type OperationDemoRecord,
} from "./operation-demo-store";
import { useOperationDemo } from "./use-operation-demo";

const filters = [
  { value: "all", label: "Semua status" },
  { value: "published", label: "Diterbitkan" },
  { value: "draft", label: "Draf" },
  { value: "needs-update", label: "Perlu Update" },
  { value: "urgent", label: "Segera berakhir" },
  { value: "closed", label: "Ditutup / Arsip" },
  { value: "hidden", label: "Disembunyikan" },
] as const;

type StatusFilter = (typeof filters)[number]["value"];
type ManagementAction = Parameters<typeof manageOperationDemoOpportunity>[1];
type Feedback = { error: boolean; message: string };

const actionMessages: Record<ManagementAction, string> = {
  hide: "Peluang disembunyikan dari katalog demo mahasiswa.",
  unhide: "Peluang ditampilkan kembali di katalog demo mahasiswa.",
  delete: "Peluang dihapus dari daftar. Riwayat perubahan tetap tersedia.",
};

const subtleAction = "inline-flex min-h-11 items-center rounded-control px-3 text-sm font-semibold text-secondary underline-offset-4 hover:underline focus-visible:underline";

function describeRecord(record: OperationDemoRecord, now: number) {
  const opportunity = toPreviewOpportunity(record.draft);
  const deadlineAt = Date.parse(opportunity.registrationDeadline);
  const live = record.status === "published" || record.status === "needs-update";
  const deadline = Number.isFinite(deadlineAt) ? getRegistrationState(opportunity, now) : undefined;

  return {
    record,
    opportunity,
    deadlineAt: deadline ? deadlineAt : Number.MAX_VALUE,
    deadline,
    closed: live && deadline?.status === "closed",
    urgent: live && deadline?.status === "urgent",
  };
}

function matchesStatus(item: ReturnType<typeof describeRecord>, filter: StatusFilter) {
  const { record, urgent, closed } = item;

  switch (filter) {
    case "all": return true;
    case "published": return (record.status === "published" || record.status === "needs-update") && !closed;
    case "urgent": return urgent;
    case "closed": return closed;
    default: return record.status === filter;
  }
}

export function OperationManageOpportunities() {
  const { records, state } = useOperationDemo();
  const [mountedAt] = useState(Date.now);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<OpportunityCategory | "all">("all");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const deleteOpener = useRef<HTMLButtonElement>(null);
  const cancelButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (confirmingId) cancelButton.current?.focus();
  }, [confirmingId]);

  const now = records.reduce((latest, record) => Math.max(latest, Date.parse(record.updatedAt)), mountedAt);
  const query = search.trim().toLocaleLowerCase("id-ID");
  const matches = records
    .filter(({ id, draft }) => (
      (category === "all" || draft.category === category) &&
      [draft.title, `#${id}`, draft.organizer].some((field) => field.toLocaleLowerCase("id-ID").includes(query))
    ))
    .map((record) => describeRecord(record, now))
    .filter((item) => matchesStatus(item, status))
    .sort((first, second) => Number(first.closed) - Number(second.closed) || first.deadlineAt - second.deadlineAt || first.record.id.localeCompare(second.record.id));

  function runAction(id: string, action: ManagementAction) {
    const result = manageOperationDemoOpportunity(id, action);
    if ("error" in result) {
      setFeedback({ error: true, message: result.error });
      return;
    }
    if (action === "delete") setConfirmingId(null);
    if (action === "delete" || status !== "all") heading.current?.focus();
    setFeedback({ error: false, message: actionMessages[action] });
  }

  return (
    <section aria-labelledby="manage-opportunities-title" className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 id="manage-opportunities-title" ref={heading} tabIndex={-1} className="text-section-mobile leading-tight font-bold md:text-section">
            Kelola Data Peluang
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">Cari dan kelola peluang fiktif yang tersimpan di browser ini.</p>
        </div>
        <ButtonLink href="/operation/demo/input">Input peluang baru</ButtonLink>
      </header>

      {state === "loading" && <p role="status">Memuat daftar peluang demo…</p>}
      {state === "unavailable" && <p role="alert">Daftar peluang demo tidak dapat dibaca di browser ini.</p>}
      {state === "ready" && (
        <>
          <Card className="space-y-4">
            <dl className="grid grid-cols-2 gap-x-3 gap-y-2 sm:grid-cols-4">
              {OPPORTUNITY_CATEGORIES.map((value) => (
                <div key={value}>
                  <dt className="text-xs font-semibold text-muted-foreground">{CATEGORY_LABELS[value]}</dt>
                  <dd className="text-lg font-bold">{records.filter(({ draft }) => draft.category === value).length}</dd>
                </div>
              ))}
              <div>
                <dt className="text-xs font-semibold text-muted-foreground">Draf</dt>
                <dd className="text-lg font-bold">{records.filter((record) => record.status === "draft").length}</dd>
              </div>
            </dl>

            <div role="group" aria-label="Filter peluang" className="grid gap-3 border-t border-border pt-4 sm:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr]">
              <Input
                name="search"
                type="search"
                label="Cari peluang"
                placeholder="Judul, ID, atau penyelenggara"
                value={search}
                onChange={(event) => { setConfirmingId(null); setSearch(event.currentTarget.value); }}
              />
              <Select
                name="category"
                label="Kategori"
                value={category}
                onChange={(event) => {
                  const value = event.currentTarget.value;
                  setConfirmingId(null);
                  setCategory(OPPORTUNITY_CATEGORIES.find((item) => item === value) ?? "all");
                }}
              >
                <option value="all">Semua kategori</option>
                {OPPORTUNITY_CATEGORIES.map((value) => <option key={value} value={value}>{CATEGORY_LABELS[value]}</option>)}
              </Select>
              <Select
                name="status"
                label="Status"
                value={status}
                onChange={(event) => {
                  const value = event.currentTarget.value;
                  setConfirmingId(null);
                  setStatus(filters.find((item) => item.value === value)?.value ?? "all");
                }}
              >
                {filters.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
              </Select>
            </div>
          </Card>

          <div className="space-y-3">
            <p role="status" className="text-sm font-semibold text-muted-foreground">{matches.length} peluang demo</p>
            {feedback && <p role={feedback.error ? "alert" : "status"} className="rounded-control border border-border bg-surface p-3 text-sm">{feedback.message}</p>}
            {matches.length ? (
              <ul role="list" aria-label="Daftar peluang demo" className="space-y-3">
                {matches.map(({ record, opportunity, deadline, closed, urgent }) => (
                  <li key={record.id}>
                    <Card className="space-y-3">
                      <article aria-labelledby={`${record.id}-title`} className="grid min-w-0 gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
                        <div className="min-w-0 space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant={record.draft.category}>{CATEGORY_LABELS[record.draft.category]}</Badge>
                            <Badge>{operationDemoStatusLabels[record.status]}</Badge>
                            {closed && <Badge variant="closed">{deadline?.deadlineLabel}</Badge>}
                            {urgent && <Badge variant="deadline">{deadline?.deadlineLabel}</Badge>}
                          </div>
                          <h2 id={`${record.id}-title`} className="text-xl leading-tight font-bold wrap-anywhere">{opportunity.title}</h2>
                          <p className="text-sm text-muted-foreground wrap-anywhere">#{record.id} · {opportunity.organizer}</p>
                          {deadline ? (
                            <p className="text-sm text-muted-foreground">
                              Tenggat <time dateTime={opportunity.registrationDeadline} className="font-semibold text-foreground">{formatDate(opportunity.registrationDeadline)}</time>
                            </p>
                          ) : <p className="text-sm text-muted-foreground">Tenggat belum diisi</p>}
                        </div>
                        <div className="flex flex-wrap content-start items-center gap-x-1 sm:justify-end">
                          <Link href={`/operation/demo/input/${encodeURIComponent(record.id)}`} className={subtleAction} aria-label={`Edit #${record.id}`}>Edit</Link>
                          {record.status !== "draft" && (
                            <button
                              type="button"
                              className={subtleAction}
                              onClick={() => runAction(record.id, record.status === "hidden" ? "unhide" : "hide")}
                            >
                              {record.status === "hidden" ? "Tampilkan kembali" : "Sembunyikan"}
                            </button>
                          )}
                          <button
                            type="button"
                            className={subtleAction}
                            aria-expanded={confirmingId === record.id}
                            aria-controls={confirmingId === record.id ? `${record.id}-delete` : undefined}
                            onClick={(event) => {
                              deleteOpener.current = event.currentTarget;
                              setFeedback(null);
                              setConfirmingId(record.id);
                            }}
                          >
                            Hapus
                          </button>
                        </div>
                        {confirmingId === record.id && (
                          <div id={`${record.id}-delete`} role="group" aria-labelledby={`${record.id}-delete-title`} className="space-y-3 rounded-control border border-border bg-surface-hero p-3 sm:col-span-2">
                            <div className="space-y-1">
                              <p id={`${record.id}-delete-title`} className="font-semibold">Hapus peluang #{record.id}?</p>
                              <p className="text-sm text-muted-foreground">Aksi ini menghapus peluang dari daftar demo. Riwayat perubahan tetap tersimpan.</p>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              <Button
                                ref={cancelButton}
                                variant="secondary"
                                onClick={() => { setConfirmingId(null); deleteOpener.current?.focus(); }}
                              >
                                Batal
                              </Button>
                              <Button onClick={() => runAction(record.id, "delete")}>Hapus peluang</Button>
                            </div>
                          </div>
                        )}
                      </article>
                    </Card>
                  </li>
                ))}
              </ul>
            ) : (
              <Card className="space-y-2 py-8 text-center">
                <h2 className="text-lg font-bold">{records.length ? "Peluang yang sesuai belum ditemukan" : "Belum ada peluang demo"}</h2>
                <p className="text-sm text-muted-foreground">{records.length ? "Ubah kata pencarian atau filter." : "Mulai dengan menyimpan draf di halaman Input Peluang."}</p>
              </Card>
            )}
          </div>
        </>
      )}
    </section>
  );
}
