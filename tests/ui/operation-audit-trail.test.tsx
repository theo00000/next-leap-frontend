import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { OperationAuditDetail, OperationAuditTrail } from "@/features/operation/operation-audit-trail";
import {
  manageOperationDemoOpportunity,
  operationDemoDataKey,
  readOperationDemo,
  saveOperationDemoOpportunity,
} from "@/features/operation/operation-demo-store";
import { createOpportunityDraft } from "@/features/operation/opportunity-draft";

const firstDay = Date.parse("2026-11-29T11:10:00+07:00");
const nextDay = Date.parse("2026-11-29T18:15:00.000Z");
const competitionId = "OPP-2026-L001";

afterEach(() => window.localStorage.removeItem(operationDemoDataKey));

describe("Operation demo audit", () => {
  it("shows an honest empty local history", () => {
    render(<OperationAuditTrail />);
    expect(screen.getByRole("heading", { name: "Audit Trail Demo" })).toBeVisible();
    expect(screen.getByText(/Belum ada tindakan yang tercatat/)).toBeVisible();
    expect(screen.getByText(/Perubahan pada penyimpanan peramban dapat mengubah atau menghapus riwayat/)).toBeVisible();
  });

  it("lists attempted actions only when recorded and combines action, category, search, and Jakarta-date filters", async () => {
    const competition = { ...createOpportunityDraft(), title: "Lomba Contoh" };
    saveOperationDemoOpportunity({ draft: competition, intent: "draft", now: firstDay });
    saveOperationDemoOpportunity({ draft: { ...createOpportunityDraft("scholarship"), title: "Beasiswa Contoh" }, intent: "draft", now: firstDay });
    saveOperationDemoOpportunity({ id: competitionId, draft: competition, intent: "publish", now: nextDay });
    saveOperationDemoOpportunity({ id: competitionId, draft: { ...competition, title: "Lomba Reka" }, intent: "draft", now: nextDay });

    const user = userEvent.setup();
    render(<OperationAuditTrail />);
    expect(screen.queryByRole("link", { name: /Terbitkan peluang/ })).toBeNull();
    const initial = screen.getByRole("list", { name: "Riwayat tindakan demo" });
    expect(within(initial).getAllByRole("listitem")).toHaveLength(3);
    const update = screen.getByRole("link", { name: `Lihat detail Perbarui draf #${competitionId}` });
    expect(update).toHaveAttribute("href", `/operation/demo/audit-trail/${readOperationDemo().audit[0].id}`);
    expect(screen.getByText(/Perubahan pada Judul/)).toBeVisible();
    expect(screen.getByText(/01[.:]15 WIB/)).toHaveAttribute("datetime", new Date(nextDay).toISOString());

    await user.selectOptions(screen.getByLabelText("Kategori"), "competition");
    await user.selectOptions(screen.getByLabelText("Tindakan"), "update-draft");
    await user.type(screen.getByLabelText("Cari judul atau ID"), `#${competitionId.toLowerCase()}`);
    fireEvent.change(screen.getByLabelText("Tanggal (WIB)"), { target: { value: "2026-11-30" } });
    expect(screen.getByRole("status")).toHaveTextContent("1 tindakan demo");
    expect(update).toBeVisible();
    fireEvent.change(screen.getByLabelText("Tanggal (WIB)"), { target: { value: "2026-11-29" } });
    expect(screen.getByText("Tidak ada tindakan demo yang cocok dengan filter.")).toBeVisible();
  });

  it("shows before and after values in a separate detail after removing the original demo record", () => {
    saveOperationDemoOpportunity({ draft: { ...createOpportunityDraft(), title: "Lomba Contoh" }, intent: "draft", now: firstDay });
    manageOperationDemoOpportunity(competitionId, "delete", nextDay);
    const [removed] = readOperationDemo().audit;
    render(<OperationAuditDetail id={removed.id} />);

    expect(screen.getByRole("heading", { name: "Detail Perubahan Demo" })).toBeVisible();
    expect(screen.getByText(`Hapus peluang · #${competitionId}`)).toBeVisible();
    const values = within(screen.getByRole("region", { name: "Nilai sebelum dan sesudah" }));
    expect(values.getByRole("heading", { name: "Judul" })).toBeVisible();
    expect(values.getByText("Lomba Contoh")).toBeVisible();
    expect(values.getAllByText("Kosong")).not.toHaveLength(0);
    expect(screen.getByRole("link", { name: "Kembali ke Audit Trail" })).toHaveAttribute("href", "/operation/demo/audit-trail");
  });
});
