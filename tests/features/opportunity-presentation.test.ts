import { describe, expect, it } from "vitest";
import { DEMO_NOW, getPublicOpportunities, getPublicOpportunity } from "@/features/opportunities/data";
import {
  formatDate,
  getDisplayPrice,
  getRegistrationState,
} from "@/features/opportunities/presentation";

function getFixture(id: string) {
  const opportunity = getPublicOpportunity(id);
  if (!opportunity) throw new Error(`Missing published fixture: ${id}`);
  return opportunity;
}

describe("public opportunity data", () => {
  it("returns fictional, published records from each category without registration links", () => {
    const opportunities = getPublicOpportunities();

    expect(new Set(opportunities.map(({ category }) => category))).toEqual(
      new Set(["competition", "scholarship", "upskilling"]),
    );
    expect(opportunities).not.toHaveLength(0);
    expect(opportunities.every(({ isDemo, registrationUrl }) => isDemo && !registrationUrl)).toBe(true);
  });

  it("excludes unknown, drafted, hidden, and not yet published records", () => {
    for (const id of ["unknown", "demo-draf-arus-inovasi", "demo-hidden-kelas-prototipe"]) {
      expect(getPublicOpportunity(id)).toBeUndefined();
      expect(getPublicOpportunities().some((opportunity) => opportunity.id === id)).toBe(false);
    }

    const newest = getFixture("demo-lomba-ide-kota-teduh");
    const publishedAt = Date.parse(newest.publishedAt);
    expect(getPublicOpportunity(newest.id, publishedAt - 1)).toBeUndefined();
    expect(getPublicOpportunity(newest.id, publishedAt)).toEqual(newest);
  });

  it("keeps closed published records addressable", () => {
    const archived = getFixture("demo-beasiswa-awal-semester");

    expect(getRegistrationState(archived, DEMO_NOW)).toEqual({
      status: "closed",
      daysRemaining: 0,
      deadlineLabel: "Sudah Tutup",
    });
  });
});

describe("opportunity dates", () => {
  it("uses the Jakarta calendar for the seven-day threshold", () => {
    const opportunity = getFixture("demo-lomba-ide-kota-teduh");

    expect(getRegistrationState(opportunity, Date.parse("2026-11-27T23:59:59+07:00"))).toEqual({
      status: "open",
      daysRemaining: 7,
      deadlineLabel: "4 Desember 2026",
    });
    expect(getRegistrationState(opportunity, Date.parse("2026-11-27T17:00:00Z"))).toEqual({
      status: "urgent",
      daysRemaining: 6,
      deadlineLabel: "Sisa 6 Hari",
    });
    expect(formatDate("2026-11-27T17:00:00Z")).toBe("28 November 2026");
  });

  it("shows same-day urgency until the cutoff, then closes registration", () => {
    const opportunity = getFixture("demo-lomba-ide-kota-teduh");
    const cutoff = Date.parse(opportunity.registrationDeadline);

    expect(getRegistrationState(opportunity, cutoff - 1)).toEqual({
      status: "urgent",
      daysRemaining: 0,
      deadlineLabel: "Tutup Hari Ini",
    });
    expect(getRegistrationState(opportunity, cutoff).status).toBe("closed");
  });

  it("keeps a future opening distinct from open registration", () => {
    const opportunity = getFixture("demo-lomba-ide-kota-teduh");
    const upcoming = { ...opportunity, registrationOpensAt: "2026-11-30T09:00:00+07:00" };

    expect(getRegistrationState(upcoming, DEMO_NOW).status).toBe("upcoming");
  });
});

describe("opportunity prices", () => {
  it("omits a scholarship registration price and shows free and regular prices where applicable", () => {
    expect(getDisplayPrice(getFixture("demo-beasiswa-ruang-tumbuh"), DEMO_NOW)).toBeUndefined();
    expect(getDisplayPrice(getFixture("demo-lomba-rancang-aplikasi-kampus"), DEMO_NOW)).toEqual({
      kind: "free",
      label: "Gratis",
    });
    expect(getDisplayPrice(getFixture("demo-upskilling-data-untuk-cerita"), DEMO_NOW)).toEqual({
      kind: "regular",
      label: "Rp 200.000",
    });
  });

  it("shows the early bird amount and discount until the exact expiry", () => {
    const opportunity = getFixture("demo-lomba-ide-kota-teduh");
    const endsAt = "2026-12-01T23:59:59+07:00";
    const expiry = Date.parse(endsAt);

    expect(getDisplayPrice(opportunity, expiry - 1)).toEqual({
      kind: "early-bird",
      label: "Rp 90.000",
      regularLabel: "Rp 150.000",
      discountPercent: 40,
      endsAt,
    });
    expect(getDisplayPrice(opportunity, expiry)).toEqual({ kind: "regular", label: "Rp 150.000" });
  });
});
