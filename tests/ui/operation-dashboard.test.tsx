import { act, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import OperationDemoPage from "@/app/operation/demo/page";
import { createOpportunityDraft, type OpportunityDraft } from "@/features/operation/opportunity-draft";
import {
  manageOperationDemoOpportunity,
  operationDemoDataKey,
  readOperationDemo,
  saveOperationDemoOpportunity,
} from "@/features/operation/operation-demo-store";

const now = Date.parse("2026-11-29T10:00:00+07:00");
const posterSrc = "data:image/png;base64,QUJD";
const competition: OpportunityDraft = {
  ...createOpportunityDraft(),
  title: "Lomba Dekat Tenggat",
  organizer: "Panitia Demo",
  subcategory: "Innovation Challenge & Hackathon",
  themes: ["Teknologi"],
  description: "Deskripsi kegiatan fiktif.",
  requirements: "Persyaratan peserta.",
  poster: { type: "image/png", size: 1024, width: 1080, height: 1350 },
  registrationOpensAt: "2026-11-25",
  registrationDeadline: "2026-12-02",
  eventDate: "2026-12-07",
  regularPrice: "50000",
  earlyBirdPrice: "30000",
  earlyBirdEndsAt: "2026-12-01",
  registrationUrl: "https://example.org/contoh",
  source: "Website",
};

function expectMetric(label: string, count: number) {
  const summary = within(screen.getByRole("region", { name: "Ringkasan demo" }));
  expect(summary.getByText(label, { selector: "dt" }).nextElementSibling).toHaveTextContent(String(count));
}

describe("Operation demo dashboard", () => {
  beforeEach(() => {
    window.localStorage.removeItem(operationDemoDataKey);
    vi.spyOn(Date, "now").mockReturnValue(now);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.removeItem(operationDemoDataKey);
  });

  it("derives current and 30-day counts from real demo actions and links to the most recent log", () => {
    const draft = { ...createOpportunityDraft("scholarship"), title: "Beasiswa Belum Lengkap" };
    expect(saveOperationDemoOpportunity({ draft, intent: "draft", now })).toHaveProperty("id");
    expect(saveOperationDemoOpportunity({ draft: competition, posterSrc, intent: "publish", now })).toHaveProperty("id");
    const older = { ...competition, title: "Lomba Periode Lama", registrationDeadline: "2026-12-15", eventDate: "2026-12-20", earlyBirdPrice: "", earlyBirdEndsAt: "" };
    expect(saveOperationDemoOpportunity({ draft: older, posterSrc, intent: "publish", now: now - 31 * 86400000 })).toHaveProperty("id");
    const publication = readOperationDemo().records.find(({ draft }) => draft.title === competition.title)!;
    const log = readOperationDemo().audit.find(({ opportunityId }) => opportunityId === publication.id)!;

    render(<OperationDemoPage />);

    expectMetric("Peluang terbit", 1);
    expect(screen.getByText("Lomba 1")).toBeVisible();
    expectMetric("Draf diperbarui", 1);
    expectMetric("Tenggat kurang dari 7 hari", 1);
    expectMetric("Early bird aktif", 1);
    expectMetric("Peluang perlu perhatian", 1);
    const priorities = within(screen.getByRole("region", { name: "Daftar prioritas" }));
    expect(priorities.getAllByRole("heading", { level: 3 }).map(({ textContent }) => textContent)).toEqual([competition.title, draft.title]);
    expect(priorities.getByText("Tenggat dekat")).toBeVisible();
    expect(priorities.getByText("Draf belum lengkap")).toBeVisible();
    expect(priorities.getByRole("link", { name: `Kelola ${competition.title}` })).toHaveAttribute("href", `/operation/demo/input/${publication.id}`);
    expect(priorities.getByRole("link", { name: `Cek log ${competition.title}` })).toHaveAttribute("href", `/operation/demo/audit-trail/${log.id}`);

    act(() => { manageOperationDemoOpportunity(publication.id, "hide", now); });
    expectMetric("Peluang terbit", 0);
    expectMetric("Tenggat kurang dari 7 hari", 0);
    expectMetric("Early bird aktif", 0);
    expect(priorities.queryByRole("heading", { name: competition.title })).not.toBeInTheDocument();
  });

  it("shows a truthful empty dashboard and identifies unavailable browser data", () => {
    const { unmount } = render(<OperationDemoPage />);
    expect(screen.getByText("Belum ada peluang prioritas di demo ini.")).toBeVisible();
    expect(screen.getByRole("link", { name: "Input peluang" })).toHaveAttribute("href", "/operation/demo/input");
    expect(screen.getByRole("link", { name: "Katalog demo mahasiswa" })).toHaveAttribute("href", "/demo-catalog");
    unmount();

    window.localStorage.setItem(operationDemoDataKey, JSON.stringify({ invalid: true }));
    render(<OperationDemoPage />);
    expect(screen.getByRole("alert")).toHaveTextContent("Data demo tidak dapat diakses");
    expect(screen.queryByRole("region", { name: "Ringkasan demo" })).not.toBeInTheDocument();
  });
});
