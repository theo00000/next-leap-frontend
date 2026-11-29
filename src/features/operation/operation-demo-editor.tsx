"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import { Container } from "@/components/ui/container";
import { createOpportunityDraft, type OpportunityDraft } from "./opportunity-draft";
import { operationDemoStatusLabels, saveOperationDemoOpportunity } from "./operation-demo-store";
import { OperationOpportunityForm } from "./operation-opportunity-form";
import { useOperationDemo } from "./use-operation-demo";

export function OperationDemoEditor({ id }: { id?: string }) {
  const router = useRouter();
  const createdId = useRef<string | undefined>(undefined);
  const { records, state } = useOperationDemo();
  const record = records.find((item) => item.id === id);

  if (state === "loading") return <Container className="py-8"><p role="status">Memuat data demo…</p></Container>;
  if (state === "unavailable") return <Container className="py-8"><p role="alert">Data demo tidak dapat diakses di browser ini.</p></Container>;
  if (id && !record) {
    return (
      <Container className="space-y-3 py-8">
        <h1 className="text-section-mobile font-bold">Peluang demo tidak ditemukan</h1>
        <Link href="/operation/demo/input" className="inline-flex min-h-12 items-center font-semibold text-secondary underline">Input peluang baru</Link>
      </Container>
    );
  }

  function save(draft: OpportunityDraft, intent: "draft" | "publish", posterSrc?: string) {
    const result = saveOperationDemoOpportunity({ id: id ?? createdId.current, draft, posterSrc, intent });
    if ("error" in result) return result.error;
    if (!id && !createdId.current) {
      createdId.current = result.id;
      router.replace(`/operation/demo/input/${result.id}`);
    }
  }

  const maySaveDraft = !record || record.status === "draft";

  return (
    <>
      {record && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-x-5 rounded-control bg-match-surface px-4 py-3 text-sm">
          <p role="status" className="font-semibold">#{record.id} · {operationDemoStatusLabels[record.status]} di browser ini</p>
          {record.publishedAt && record.status !== "hidden" && (
            <Link href="/demo-catalog" className="inline-flex min-h-10 items-center font-semibold text-secondary underline">
              Buka katalog demo mahasiswa
            </Link>
          )}
        </div>
      )}
      <OperationOpportunityForm
        key={record?.id ?? "new"}
        initialDraft={record?.draft ?? createOpportunityDraft()}
        initialPosterSrc={record?.posterSrc}
        editing={Boolean(record)}
        lockCategory={Boolean(record)}
        allowDraftSave={maySaveDraft}
        publishLabel={maySaveDraft ? undefined : "Simpan perubahan demo"}
        onSaveDraftAction={(draft, posterSrc) => save(draft, "draft", posterSrc)}
        onPublishAction={(draft, posterSrc) => save(draft, "publish", posterSrc)}
      />
    </>
  );
}
