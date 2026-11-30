import { describe, expect, it } from "vitest";
import type { OpportunityCategory } from "@/features/opportunities/model";
import { getDisplayPrice, getRegistrationState, isPublicOpportunity } from "@/features/opportunities/presentation";
import {
  createOpportunityDraft,
  DRAFT_SUBCATEGORIES,
  MAX_POSTER_BYTES,
  toPreviewOpportunity,
  toPublishedOpportunity,
  validatePoster,
  validatePublication,
  type OpportunityDraft,
} from "@/features/operation/opportunity-draft";

const poster = { type: "image/png", size: 1024, width: 1080, height: 1350 };
const posterSrc = "data:image/png;base64,QUJD";
const publishedAt = "2026-11-29T12:00:00+07:00";

function validDraft(category: OpportunityCategory): OpportunityDraft {
  return {
    ...createOpportunityDraft(category),
    title: "Peluang Contoh Uji",
    organizer: "Organisasi Contoh",
    description: "Deskripsi peluang fiktif.",
    requirements: "Syarat contoh satu\nSyarat contoh dua",
    subcategory: DRAFT_SUBCATEGORIES[category][0],
    registrationOpensAt: "2026-11-29",
    registrationDeadline: "2026-12-04",
    eventDate: "2026-12-07",
    poster,
    source: "Website",
    registrationUrl: "https://example.org/pendaftaran",
    themes: ["Teknologi"],
    educationLevels: ["S1"],
    regularPrice: "0",
    competency: "Data Science & Machine Learning",
    deliveryFormat: "Online",
    curriculum: "Materi contoh satu.",
    benefits: "Akses latihan.",
  };
}

describe("Operation demo draft and publication", () => {
  it("serializes an incomplete draft and keeps its preview outside public discovery", () => {
    const draft = createOpportunityDraft();
    expect(JSON.parse(JSON.stringify(draft))).toEqual(draft);
    expect(validatePublication(draft)).toMatchObject({ title: expect.any(String), poster: expect.any(String) });
    const preview = toPreviewOpportunity(draft);
    expect(preview).toMatchObject({
      isDemo: true,
      publicationStatus: "draft",
      title: "Judul belum diisi",
      organizer: "Penyelenggara belum diisi",
      registrationDeadline: "",
    });
    expect(isPublicOpportunity(preview, Date.parse(publishedAt))).toBe(false);
    expect(toPublishedOpportunity("contoh", draft, publishedAt, posterSrc)).toBeNull();
  });

  it.each(["competition", "scholarship", "upskilling"] as const)("publishes a valid %s example", (category) => {
    const draft = validDraft(category);
    expect(validatePublication(draft)).toEqual({});
    expect(toPublishedOpportunity("contoh", draft, publishedAt)).toBeNull();

    const published = toPublishedOpportunity("contoh", draft, publishedAt, posterSrc);
    expect(published).toMatchObject({
      id: "contoh",
      category,
      isDemo: true,
      publicationStatus: "published",
      registrationOpensAt: "2026-11-29T00:00:00+07:00",
      registrationDeadline: "2026-12-04T23:59:59.999+07:00",
      poster: { src: posterSrc, alt: "Poster Peluang Contoh Uji" },
    });
    expect(published && isPublicOpportunity(published, Date.parse(publishedAt))).toBe(true);
  });

  it("validates poster file type, size, and provisional aspect ratio", () => {
    expect(validatePoster(poster)).toBeUndefined();
    expect(validatePoster({ ...poster, type: "image/jpeg", size: MAX_POSTER_BYTES })).toBeUndefined();
    expect(validatePoster(null)).toMatch(/poster/i);
    expect(validatePoster({ ...poster, type: "image/webp" })).toMatch(/JPG atau PNG/);
    expect(validatePoster({ ...poster, size: MAX_POSTER_BYTES + 1 })).toMatch(/maksimal 5 MB/);
    expect(validatePoster({ ...poster, height: 1080 })).toMatch(/rasio 4:5/);
  });

  it("rejects missing competition fields and invalid dates while allowing same-day registration", () => {
    const draft = validDraft("competition");
    expect(validatePublication({ ...draft, registrationDeadline: draft.registrationOpensAt })).toEqual({});
    expect(validatePublication({
      ...draft,
      title: "X".repeat(101),
      themes: [],
      requirements: " ",
      eventDate: "2026-11-28",
      registrationDeadline: "2026-11-28",
      stages: [{ label: "Final", date: "2026-02-30" }],
    })).toMatchObject({
      title: expect.any(String), themes: expect.any(String), requirements: expect.any(String),
      eventDate: expect.stringMatching(/tidak boleh sebelum/), registrationDeadline: expect.stringMatching(/sebelum/),
      stages: expect.any(String),
    });
  });

  it("requires a scholarship's destination and degree criteria only as applicable", () => {
    const draft = { ...validDraft("scholarship"), eventDate: "" };
    expect(validatePublication({ ...draft, regularPrice: "", earlyBirdPrice: "-1", minimumGpa: "3,80" })).toEqual({});
    expect(validatePublication({ ...draft, subcategory: "Student Exchange", educationLevels: [], minimumGpa: "4,01" })).toMatchObject({
      country: expect.any(String), educationLevels: expect.any(String), minimumGpa: expect.any(String),
    });
    expect(validatePublication({ ...draft, subcategory: "Funding Kuliah Luar Negeri", country: "Jepang" })).toEqual({});
  });

  it("uses the upskilling event day when the optional override is absent", () => {
    const draft = { ...validDraft("upskilling"), registrationOpensAt: "", registrationDeadline: "" };
    expect(validatePublication(draft)).toEqual({});
    expect(toPreviewOpportunity(draft).registrationDeadline).toBe("2026-12-07T23:59:59.999+07:00");
    expect(validatePublication({ ...draft, deliveryFormat: "Hybrid", location: "", registrationDeadline: "2026-12-08" })).toMatchObject({
      location: expect.any(String), registrationDeadline: expect.stringMatching(/setelah tanggal pelaksanaan/),
    });
    expect(validatePublication({ ...draft, subcategory: "Workshop Praktikal", curriculum: "", benefits: "" })).toMatchObject({
      subcategory: expect.any(String), curriculum: expect.any(String), benefits: expect.any(String),
    });
  });

  it("validates pricing and displays the shared early bird treatment within a valid period", () => {
    const draft = { ...validDraft("upskilling"), regularPrice: "150000", earlyBirdPrice: "90000", earlyBirdEndsAt: "2026-12-03" };
    expect(validatePublication({ ...draft, regularPrice: "-1" }).regularPrice).toBeDefined();
    expect(validatePublication({ ...draft, earlyBirdPrice: "150000" }).earlyBirdPrice).toMatch(/lebih rendah/);
    expect(validatePublication({ ...draft, earlyBirdPrice: "" }).earlyBirdPrice).toBeDefined();
    expect(validatePublication({ ...draft, earlyBirdEndsAt: "2026-12-05" }).earlyBirdEndsAt).toMatch(/setelah tenggat/);
    expect(validatePublication({ ...draft, partnerDiscount: true }).partnerDiscountEvidence).toBeDefined();
    expect(validatePublication({ ...draft, partnerDiscount: true, partnerDiscountEvidence: "Konfirmasi demo" })).toEqual({});
    const preview = toPreviewOpportunity(draft);
    expect(getDisplayPrice(preview, Date.parse(publishedAt))).toMatchObject({ kind: "early-bird", discountPercent: 40 });
    expect(getDisplayPrice(preview, Date.parse("2026-12-04T08:00:00+07:00"))).toMatchObject({ kind: "regular" });
    expect(getDisplayPrice(toPreviewOpportunity({ ...draft, earlyBirdEnabled: false }), Date.parse(publishedAt))).toMatchObject({ kind: "regular" });
  });

  it("validates URL syntax without checking reachability and excludes internal data from public projection", () => {
    const draft = validDraft("upskilling");
    for (const registrationUrl of ["http://example.org", "https://", "https:///example.org", "https://nama:rahasia@example.org", "apa saja"]) {
      expect(validatePublication({ ...draft, registrationUrl }).registrationUrl).toBeDefined();
    }
    const preview = toPreviewOpportunity({
      ...draft,
      registrationOpensAt: "2026-11-29T18:30",
      internalNotes: "Rahasia catatan demo",
      partnerDiscountEvidence: "Rahasia bukti demo",
    }, posterSrc);
    expect(preview.registrationOpensAt).toBe("2026-11-29T18:30:00+07:00");
    expect(getRegistrationState(preview, Date.parse(publishedAt)).status).toBe("upcoming");
    expect(JSON.stringify(preview)).not.toMatch(/Rahasia|internalNotes|partnerDiscountEvidence|Website/);
    expect(preview.requirements).toEqual(["Syarat contoh satu", "Syarat contoh dua"]);
  });
});
