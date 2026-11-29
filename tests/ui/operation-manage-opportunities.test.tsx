import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { createOpportunityDraft, DRAFT_SUBCATEGORIES } from "@/features/operation/opportunity-draft";
import {
  getStudentDemoCatalog,
  operationDemoDataKey,
  readOperationDemo,
  saveOperationDemoOpportunity,
} from "@/features/operation/operation-demo-store";
import { OperationManageOpportunities } from "@/features/operation/operation-manage-opportunities";

const poster = { type: "image/png", size: 32, width: 100, height: 125 };
const posterSrc = "data:image/png;base64,QUJD";

function dateFromToday(days: number) {
  return new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);
}

function newCompetition(title: string, closeInDays: number) {
  const result = saveOperationDemoOpportunity({
    draft: {
      ...createOpportunityDraft("competition"),
      title,
      organizer: "Studio Percobaan",
      subcategory: DRAFT_SUBCATEGORIES.competition[0],
      themes: ["Teknologi"],
      description: "Peluang fiktif untuk demo.",
      requirements: "Berstatus mahasiswa aktif.",
      poster,
      registrationOpensAt: dateFromToday(-40),
      registrationDeadline: dateFromToday(closeInDays),
      eventDate: dateFromToday(closeInDays + 2),
      regularPrice: "0",
      registrationUrl: "https://example.org/daftar",
      source: "Website",
    },
    posterSrc,
    intent: "publish",
  });
  if ("error" in result) throw new Error(result.error);
  return result.id;
}

describe("Operation demo management", () => {
  beforeEach(() => window.localStorage.removeItem(operationDemoDataKey));

  it("combines search, category and status, including urgent and archived deadlines", async () => {
    const user = userEvent.setup();
    const id = newCompetition("Rancang Kota Sejuk", 3);
    newCompetition("Riset Kota Lama", -20);
    saveOperationDemoOpportunity({ draft: { ...createOpportunityDraft("scholarship"), title: "Beasiswa Ruang Demo" }, intent: "draft" });

    render(<OperationManageOpportunities />);

    expect(screen.getAllByRole("article")).toHaveLength(3);
    const search = screen.getByRole("searchbox", { name: "Cari peluang" });
    const status = screen.getByRole("combobox", { name: "Status" });
    await user.type(search, "studio percobaan");
    await user.selectOptions(screen.getByRole("combobox", { name: "Kategori" }), "competition");
    await user.selectOptions(status, "urgent");
    const active = within(screen.getByRole("article", { name: "Rancang Kota Sejuk" }));
    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(active.getByText(/sisa \d+ hari/i)).toBeVisible();
    expect(active.getByRole("link", { name: `Edit #${id}` })).toHaveAttribute("href", `/operation/demo/input/${id}`);

    await user.selectOptions(status, "closed");
    expect(screen.getByRole("article", { name: "Riset Kota Lama" })).toBeVisible();
    expect(screen.getByText("Sudah Tutup")).toBeVisible();
    await user.clear(search);
    await user.type(search, `#${id.toLowerCase()}`);
    expect(screen.getByRole("heading", { name: "Peluang yang sesuai belum ditemukan" })).toBeVisible();
    await user.selectOptions(status, "published");
    expect(screen.getByRole("article", { name: "Rancang Kota Sejuk" })).toBeVisible();
  });

  it("hides and restores a published record in the student demo catalog", async () => {
    const user = userEvent.setup();
    const id = newCompetition("Kompetisi yang dapat disembunyikan", 20);

    render(<OperationManageOpportunities />);

    await user.click(screen.getByRole("button", { name: "Sembunyikan" }));
    expect(screen.getByText("Disembunyikan", { selector: "span" })).toBeVisible();
    expect(getStudentDemoCatalog(readOperationDemo().records, Date.now())).toHaveLength(0);

    await user.selectOptions(screen.getByRole("combobox", { name: "Status" }), "hidden");
    await user.click(screen.getByRole("button", { name: "Tampilkan kembali" }));
    expect(screen.queryByRole("article")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Kelola Data Peluang" })).toHaveFocus();
    expect(getStudentDemoCatalog(readOperationDemo().records, Date.now()).map((item) => item.id)).toEqual([id]);
  });

  it("requires confirmation before deleting and keeps audit history", async () => {
    const user = userEvent.setup();
    const id = newCompetition("Kompetisi yang dapat dihapus", 20);

    render(<OperationManageOpportunities />);

    const deleteButton = screen.getByRole("button", { name: "Hapus", exact: true });
    await user.click(deleteButton);
    const confirmation = within(screen.getByRole("group", { name: `Hapus peluang #${id}?` }));
    const cancel = confirmation.getByRole("button", { name: "Batal" });
    expect(cancel).toHaveFocus();
    expect(readOperationDemo().records).toHaveLength(1);

    await user.click(cancel);
    expect(deleteButton).toHaveFocus();
    expect(screen.queryByRole("group", { name: `Hapus peluang #${id}?` })).not.toBeInTheDocument();

    await user.click(deleteButton);
    await user.click(screen.getByRole("button", { name: "Hapus peluang", exact: true }));
    expect(screen.getByRole("heading", { name: "Belum ada peluang demo" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "Kelola Data Peluang" })).toHaveFocus();
    expect(readOperationDemo().audit[0]).toMatchObject({ action: "delete", opportunityId: id });
  });
});
