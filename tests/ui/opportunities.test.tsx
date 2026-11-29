import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import OpportunityDetailPage from "@/app/(student)/opportunities/[id]/page";
import type { Opportunity } from "@/features/opportunities/model";
import { OpportunityCard } from "@/features/opportunities/opportunity-card";
import { OpportunityDetail } from "@/features/opportunities/opportunity-detail";
import { createDemoProfile } from "@/features/student/demo/model";
import { StudentDemoProvider } from "@/features/student/demo/provider";

const now = Date.parse("2026-12-01T09:00:00+07:00");

const competition = {
  id: "contoh lomba",
  category: "competition",
  title: "Tantangan Rancang Kampus",
  organizer: "Komunitas Kampus Contoh",
  isDemo: true,
  publicationStatus: "published",
  publishedAt: "2026-11-26T09:00:00+07:00",
  registrationOpensAt: "2026-11-29T09:00:00+07:00",
  registrationDeadline: "2026-12-05T23:59:59+07:00",
  subcategory: "UI/UX & Product Design",
  theme: ["Pendidikan"],
  description: "Rancang solusi untuk kebutuhan mahasiswa.",
  requirements: ["Berstatus mahasiswa aktif"],
  schedule: [{ date: "2026-12-10", label: "Presentasi final" }],
  price: { regular: 0 },
} satisfies Opportunity;

const scholarship = {
  id: "contoh-beasiswa",
  category: "scholarship",
  title: "Beasiswa Cakrawala",
  organizer: "Yayasan Kampus Contoh",
  isDemo: true,
  publicationStatus: "published",
  publishedAt: "2026-11-27T09:00:00+07:00",
  registrationDeadline: "2026-12-20T23:59:59+07:00",
  scholarshipType: "Pendanaan Kuliah",
  funding: "Bantuan biaya pendidikan tiap semester",
  description: "Bantuan pendidikan untuk mahasiswa.",
} satisfies Opportunity;

const upskilling = {
  id: "contoh-upskilling",
  category: "upskilling",
  title: "Kelas Dasar Data",
  organizer: "Komunitas Data Contoh",
  isDemo: true,
  publicationStatus: "published",
  publishedAt: "2026-11-28T09:00:00+07:00",
  registrationDeadline: "2026-12-12T23:59:59+07:00",
  description: "Pelajari cara membaca data.",
  programFormat: "Bootcamp Intensif",
  deliveryFormat: "Online",
  competency: "Data Science & Machine Learning",
  eventDate: "2026-12-14",
  poster: { src: "/demo-kelas-data.webp", alt: "Ilustrasi kelas analisis data" },
  price: {
    regular: 200_000,
    earlyBird: { amount: 150_000, endsAt: "2026-12-03T12:00:00+07:00" },
  },
} satisfies Opportunity;

describe("OpportunityCard", () => {
  it("renders the three categories and labels scholarship funding", () => {
    render(
      <>
        <OpportunityCard opportunity={competition} now={now} />
        <OpportunityCard opportunity={scholarship} now={now} />
        <OpportunityCard opportunity={upskilling} now={now} />
      </>,
    );

    const [competitionCard, scholarshipCard, upskillingCard] = screen.getAllByRole("article").map((card) => within(card));
    expect(competitionCard.getByText("Lomba")).toBeVisible();
    expect(competitionCard.getByText("Gratis")).toBeVisible();
    expect(competitionCard.getByText("Poster belum tersedia")).toBeVisible();
    expect(competitionCard.getByText("Sisa 4 Hari")).toBeVisible();
    expect(competitionCard.getByText("5 Desember 2026")).toHaveAttribute(
      "datetime",
      competition.registrationDeadline,
    );
    expect(scholarshipCard.getByText("Beasiswa")).toBeVisible();
    expect(scholarshipCard.getByText(scholarship.funding)).toBeVisible();
    expect(scholarshipCard.queryByText("Biaya pendaftaran")).not.toBeInTheDocument();
    expect(upskillingCard.getByText("Upskilling")).toBeVisible();
    expect(upskillingCard.getByRole("img", { name: upskilling.poster.alt })).toBeInTheDocument();
    expect(upskillingCard.getByText("Bootcamp Intensif · Online")).toBeVisible();
  });

  it("uses the regular price after early bird expires and marks a closed opportunity", () => {
    const { rerender } = render(<OpportunityCard opportunity={upskilling} now={now} />);

    expect(screen.getByText("Rp 150.000")).toBeVisible();
    expect(screen.getByText("Rp 200.000").tagName).toBe("DEL");
    expect(screen.getByText("Hemat 25%")).toBeVisible();

    rerender(<OpportunityCard opportunity={upskilling} now={Date.parse(upskilling.price.earlyBird.endsAt)} />);
    expect(screen.queryByText("Rp 150.000")).not.toBeInTheDocument();
    expect(screen.queryByText("Hemat 25%")).not.toBeInTheDocument();
    expect(screen.getByText("Rp 200.000")).toBeVisible();

    rerender(<OpportunityCard opportunity={upskilling} now={Date.parse(upskilling.registrationDeadline)} />);
    expect(screen.getByText("Sudah Tutup")).toBeVisible();
    expect(screen.getByRole("link", { name: /lihat detail/i })).toBeInTheDocument();
  });

  it("renders the bookmark separately from its detail link and keeps previews read-only", () => {
    const { rerender } = render(
      <OpportunityCard
        opportunity={competition}
        now={now}
        bookmark={<button type="button">Simpan peluang</button>}
        recommendation="Sesuai topik pendidikan yang kamu pilih."
      />,
    );

    const detail = screen.getByRole("link", { name: `Lihat detail ${competition.title}` });
    expect(detail).toHaveAttribute("href", "/opportunities/contoh%20lomba");
    expect(detail).not.toContainElement(screen.getByRole("button", { name: "Simpan peluang" }));
    expect(screen.getByText("Sesuai topik pendidikan yang kamu pilih.")).toBeVisible();

    const draft = { ...competition, publicationStatus: "draft" } satisfies Opportunity;
    rerender(<OpportunityCard opportunity={draft} now={now} />);
    expect(screen.queryByRole("article")).not.toBeInTheDocument();

    rerender(<OpportunityCard opportunity={draft} now={now} mode="preview" />);
    expect(screen.getByRole("heading", { name: competition.title })).toBeVisible();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

describe("OpportunityDetail", () => {
  it("shows a demo entry, category navigation, requirements and stages without offering external registration", () => {
    render(
      <OpportunityDetail
        opportunity={{ ...competition, registrationUrl: "https://example.org/daftar" }}
        now={now}
      />,
      { wrapper: StudentDemoProvider },
    );

    expect(screen.getByRole("heading", { name: competition.title, level: 1 })).toBeVisible();
    expect(screen.getByRole("link", { name: "Kembali ke Competition" })).toHaveAttribute("href", "/competition");
    expect(screen.getByRole("link", { name: "Masuk atau coba demo" })).toHaveAttribute("href", "/login");
    expect(screen.getByText("Berstatus mahasiswa aktif")).toBeVisible();
    expect(screen.getByText("Presentasi final")).toBeVisible();
    expect(screen.getByText("Pendaftaran tidak tersedia untuk peluang contoh.")).toBeVisible();
    expect(screen.getByRole("button", { name: "Daftar" })).toBeDisabled();
    expect(screen.queryByRole("link", { name: "Daftar" })).not.toBeInTheDocument();
  });

  it("shows demo qualification per criterion without assuming enrollment or documents", () => {
    const opportunity = { ...competition, requirements: ["Mahasiswa aktif S1", "Transkrip nilai terakhir"] };
    const profile = { ...createDemoProfile(), educationLevel: "D3" as const };

    render(
      <StudentDemoProvider adapter={{ load: () => ({ profile, savedIds: [] }), save() {}, clear() {} }}>
        <OpportunityDetail opportunity={opportunity} now={now} />
      </StudentDemoProvider>,
    );

    const qualification = within(screen.getByRole("region", { name: "Cek kualifikasi" }));
    expect(qualification.getByText(/profil fiktif/)).toBeVisible();
    expect(qualification.getByText("Belum terpenuhi")).toBeVisible();
    expect(qualification.getAllByText("Belum dapat dinilai")).toHaveLength(2);
    expect(qualification.getByRole("link", { name: "Perbarui profil demo" })).toHaveAttribute("href", "/profile");
    expect(qualification.queryByRole("link", { name: "Masuk atau coba demo" })).not.toBeInTheDocument();
    expect(qualification.queryByText(/\d+%/)).not.toBeInTheDocument();
  });

  it("only offers HTTPS registration while a real opportunity is accepting registrations", () => {
    const opportunity = { ...competition, isDemo: false, registrationUrl: "https://example.org/daftar" };
    const { rerender } = render(<OpportunityDetail opportunity={opportunity} now={now} />, { wrapper: StudentDemoProvider });
    expect(screen.getByRole("link", { name: "Daftar" })).toHaveAttribute("href", opportunity.registrationUrl);

    rerender(<OpportunityDetail opportunity={opportunity} now={Date.parse(competition.registrationDeadline)} />);
    expect(screen.getByText("Pendaftaran sudah ditutup.")).toBeVisible();
    expect(screen.getByRole("button", { name: "Daftar" })).toBeDisabled();

    rerender(<OpportunityDetail opportunity={{ ...opportunity, registrationUrl: "javascript:void(0)" }} now={now} />);
    expect(screen.getByText("Tautan pendaftaran belum tersedia.")).toBeVisible();
    expect(screen.queryByRole("link", { name: "Daftar" })).not.toBeInTheDocument();
  });
});

describe("Opportunity detail route", () => {
  it("loads a published opportunity by ID", async () => {
    render(await OpportunityDetailPage({ params: Promise.resolve({ id: "demo-lomba-ide-kota-teduh" }) }), {
      wrapper: StudentDemoProvider,
    });

    expect(screen.getByRole("heading", { name: "Kompetisi Ide Kota Teduh", level: 1 })).toBeVisible();
    expect(screen.getByRole("button", { name: "Daftar" })).toBeDisabled();
  });

  it.each(["tidak-ada", "demo-draf-arus-inovasi"])("returns not found for %s", async (id) => {
    await expect(OpportunityDetailPage({ params: Promise.resolve({ id }) })).rejects.toThrow(
      "NEXT_HTTP_ERROR_FALLBACK;404",
    );
  });
});
