import { afterEach, describe, expect, it, vi } from "vitest";
import { getPublicOpportunity } from "@/features/opportunities/data";
import { createOpportunityDraft, type OpportunityDraft } from "@/features/operation/opportunity-draft";
import {
  getStudentDemoCatalog, manageOperationDemoOpportunity, operationDemoDataKey, readOperationDemo,
  saveOperationDemoOpportunity,
} from "@/features/operation/operation-demo-store";

const now = Date.parse("2026-11-29T10:00:00+07:00");
const posterSrc = "data:image/jpeg;base64,QUJD";
const competition: OpportunityDraft = {
  ...createOpportunityDraft(), title: "Lomba Demo Uji", organizer: "Panitia Contoh",
  subcategory: "Innovation Challenge & Hackathon", themes: ["Teknologi"], description: "Deskripsi demo.",
  requirements: "Syarat publik", poster: { type: "image/jpeg", size: 1024, width: 1080, height: 1350 },
  registrationOpensAt: "2026-11-29", registrationDeadline: "2026-12-04", eventDate: "2026-12-10",
  regularPrice: "0", registrationUrl: "https://example.org/contoh", source: "Website", internalNotes: "Catatan internal demo",
};

afterEach(() => {
  vi.restoreAllMocks();
  window.localStorage.removeItem(operationDemoDataKey);
});

describe("Operation demo curation persistence", () => {
  it("saves an incomplete draft and publishes the same record only after validation", () => {
    const result = saveOperationDemoOpportunity({ draft: createOpportunityDraft(), intent: "draft", now });
    expect(result).toEqual({ id: "OPP-2026-L001" });
    const id = "OPP-2026-L001";
    expect(readOperationDemo().records).toMatchObject([{ id, status: "draft" }]);
    expect(getStudentDemoCatalog(readOperationDemo().records, now)).toEqual([]);
    expect(saveOperationDemoOpportunity({ id, draft: { ...competition, registrationUrl: "http://example.org" }, posterSrc, intent: "publish", now })).toHaveProperty("error");
    expect(readOperationDemo().audit).toHaveLength(1);
    expect(saveOperationDemoOpportunity({ id, draft: competition, posterSrc, intent: "publish", now })).toEqual({ id });
    expect(readOperationDemo().records).toHaveLength(1);
    const catalog = getStudentDemoCatalog(readOperationDemo().records, now);
    expect(catalog).toMatchObject([{ id, isDemo: true, title: competition.title }]);
    expect(JSON.stringify(catalog)).not.toMatch(/Catatan internal demo|Website/);
    expect(getPublicOpportunity(id, now)).toBeUndefined();
    expect(readOperationDemo().audit.map(({ action }) => action)).toEqual(["publish", "create-draft"]);
  });

  it("hides, restores, and deletes only the selected demo record while keeping change history", () => {
    const id = "OPP-2026-L001";
    saveOperationDemoOpportunity({ draft: competition, posterSrc, intent: "publish", now });
    expect(manageOperationDemoOpportunity(id, "hide", now)).toEqual({ id });
    expect(getStudentDemoCatalog(readOperationDemo().records, now)).toEqual([]);
    expect(manageOperationDemoOpportunity(id, "unhide", now)).toEqual({ id });
    expect(getStudentDemoCatalog(readOperationDemo().records, now)).toHaveLength(1);
    expect(manageOperationDemoOpportunity(id, "delete", now)).toEqual({ id });
    expect(readOperationDemo().records).toEqual([]);
    expect(readOperationDemo().audit.map(({ action }) => action)).toEqual(["delete", "unhide", "hide", "publish"]);
    expect(readOperationDemo().audit[2].changes).toContainEqual({ label: "Status", before: "Terbit", after: "Disembunyikan" });
    expect(saveOperationDemoOpportunity({ draft: createOpportunityDraft(), intent: "draft", now })).toEqual({ id: "OPP-2026-L002" });
  });

  it("reports storage failures without claiming a successful write", () => {
    const id = "OPP-2026-L001";
    saveOperationDemoOpportunity({ draft: competition, posterSrc, intent: "publish", now });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new DOMException("Quota exceeded", "QuotaExceededError"); });
    expect(manageOperationDemoOpportunity(id, "hide", now)).toHaveProperty("error");
    expect(readOperationDemo().audit).toHaveLength(1);
    expect(getStudentDemoCatalog(readOperationDemo().records, now)).toHaveLength(1);
  });
});
