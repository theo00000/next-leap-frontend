import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import TopPicksPage from "@/app/(student)/top-picks/page";
import { createDemoProfile } from "@/features/student/demo/model";
import { StudentDemoProvider } from "@/features/student/demo/provider";
import type { StudentDemoAdapter, StudentDemoRecord } from "@/features/student/demo/storage";

function renderTopPicks(initialRecord: StudentDemoRecord | null = { profile: createDemoProfile(), savedIds: [] }) {
  let record = initialRecord;
  const adapter: StudentDemoAdapter = {
    load: () => record,
    save: (next) => { record = next; },
    clear: () => { record = null; },
  };

  return render(<StudentDemoProvider adapter={adapter}><TopPicksPage /></StudentDemoProvider>);
}

describe("Top Picks", () => {
  it("offers demo entry to guests instead of showing a demo profile", () => {
    renderTopPicks(null);

    expect(screen.getByRole("heading", { name: "Demo mahasiswa" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Coba demo" })).toHaveAttribute("href", "/login#demo-mahasiswa");
    expect(screen.queryByRole("heading", { name: "Halo, Alya Demo!" })).not.toBeInTheDocument();
  });

  it("shows the actual incomplete profile and keeps recommendations neutral", () => {
    renderTopPicks();

    expect(screen.getByRole("heading", { name: "Halo, Alya Demo!" })).toBeVisible();
    expect(screen.getByText("Top Picks · Demo mahasiswa")).toBeVisible();
    expect(screen.getByText("Universitas Reka Nusantara")).toBeVisible();
    expect(screen.getByRole("progressbar", { name: "Kelengkapan profil" })).toHaveValue(83);
    expect(screen.getByText("Belum diisi: semester.")).toBeVisible();
    expect(screen.getByRole("link", { name: "Perbarui Minat & Data" })).toHaveAttribute("href", "/onboarding");

    const open = within(screen.getByRole("list", { name: "Daftar peluang terbuka" }));
    expect(open.getByRole("heading", { name: "Kompetisi Ide Kota Teduh" })).toBeVisible();
    expect(open.queryByText(/Topik sesuai minatmu|Kategori pilihanmu/)).not.toBeInTheDocument();
    expect(open.queryByRole("heading", { name: "Lomba Esai Sains Warga" })).not.toBeInTheDocument();
    expect(open.queryByRole("heading", { name: "Kompetisi Arus Inovasi" })).not.toBeInTheDocument();
  });

  it("explains matches and filters them by category after academic data is completed", async () => {
    const user = userEvent.setup();
    renderTopPicks({
      profile: { ...createDemoProfile(), semesterRange: "Sem 3–4", onboardingCompleted: true },
      savedIds: [],
    });

    expect(screen.getByRole("progressbar", { name: "Kelengkapan profil" })).toHaveValue(100);
    const recommendations = within(screen.getByRole("list", { name: "Daftar rekomendasi" }));
    expect(recommendations.getByText(/Topik sesuai minatmu: Software Engineering/)).toBeVisible();
    expect(recommendations.queryByText(/\d+% cocok|eligibilitas terverifikasi/i)).not.toBeInTheDocument();

    const categoryFilters = within(screen.getByRole("group", { name: "Filter kategori rekomendasi" }));
    expect(categoryFilters.getByRole("button", { name: "Semua rekomendasi", pressed: true })).toBeVisible();
    await user.click(categoryFilters.getByRole("button", { name: "Lomba" }));
    expect(categoryFilters.getByRole("button", { name: "Lomba", pressed: true })).toHaveFocus();
    expect(screen.getByRole("status")).toHaveTextContent("3 peluang");
    expect(recommendations.getByRole("heading", { name: "Tantangan Rancang Aplikasi Kampus" })).toBeVisible();
    expect(recommendations.queryByRole("heading", { name: "Beasiswa Ruang Tumbuh" })).not.toBeInTheDocument();
  });

  it("summarizes saved opportunities backed by public records", () => {
    renderTopPicks({
      profile: createDemoProfile(),
      savedIds: ["demo-lomba-ide-kota-teduh", "demo-draf-arus-inovasi"],
    });

    const saved = within(screen.getByRole("region", { name: "Peluang tersimpan" }));
    expect(saved.getByText("1 peluang tersimpan di perangkat ini.")).toBeVisible();
  });
});
