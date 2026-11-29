import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import SavedOpportunitiesPage from "@/app/(student)/saved/page";
import TopPicksPage from "@/app/(student)/top-picks/page";
import { createDemoProfile } from "@/features/student/demo/model";
import { StudentDemoProvider } from "@/features/student/demo/provider";
import type { StudentDemoAdapter, StudentDemoRecord } from "@/features/student/demo/storage";
import { StudentBookmarkButton } from "@/features/student/student-bookmark-button";

function memoryAdapter(initial: StudentDemoRecord | null): StudentDemoAdapter {
  let record = initial;

  return {
    load: () => record,
    save: (next) => { record = next; },
    clear: () => { record = null; },
  };
}

describe("student saved opportunities", () => {
  it("keeps saved and bookmark controls within the student demo", () => {
    render(
      <StudentDemoProvider adapter={memoryAdapter(null)}>
        <StudentBookmarkButton id="demo-lomba-ide-kota-teduh" title="Kompetisi Ide Kota Teduh" />
        <SavedOpportunitiesPage />
      </StudentDemoProvider>,
    );

    expect(screen.queryByRole("button", { name: "Simpan Kompetisi Ide Kota Teduh" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Coba demo" })).toHaveAttribute("href", "/login#demo-mahasiswa");
    expect(screen.queryByRole("heading", { name: "Peluang tersimpan" })).not.toBeInTheDocument();
  });

  it("saves from Top Picks and removes a bookmark from the saved list", async () => {
    const user = userEvent.setup();
    const adapter = memoryAdapter({ profile: createDemoProfile(), savedIds: [] });
    const title = "Kompetisi Ide Kota Teduh";
    const bookmarkName = `Simpan ${title}`;
    const { rerender } = render(
      <StudentDemoProvider adapter={adapter}><TopPicksPage /></StudentDemoProvider>,
    );

    await user.click(screen.getByRole("button", { name: bookmarkName, pressed: false }));
    expect(screen.getByRole("button", { name: bookmarkName, pressed: true })).toHaveFocus();
    expect(screen.getByText("1 peluang tersimpan di perangkat ini.")).toBeVisible();
    expect(screen.getByRole("link", { name: "Lihat peluang tersimpan" })).toHaveAttribute("href", "/saved");
    expect(adapter.load()?.savedIds).toEqual(["demo-lomba-ide-kota-teduh"]);

    rerender(<StudentDemoProvider adapter={adapter}><SavedOpportunitiesPage /></StudentDemoProvider>);
    expect(screen.getByRole("link", { name: title })).toHaveAttribute("href", "/opportunities/demo-lomba-ide-kota-teduh");
    await user.click(screen.getByRole("button", { name: `Hapus ${title} dari daftar tersimpan` }));
    expect(screen.getByRole("heading", { name: "Peluang tersimpan", level: 1 })).toHaveFocus();
    expect(screen.getByRole("heading", { name: "Belum ada peluang tersimpan" })).toBeVisible();
    expect(screen.getByRole("status")).toHaveTextContent("0 peluang tersimpan");
    expect(adapter.load()?.savedIds).toEqual([]);

    rerender(<StudentDemoProvider adapter={adapter}><TopPicksPage /></StudentDemoProvider>);
    expect(screen.getByRole("button", { name: bookmarkName, pressed: false })).toBeVisible();
  });

  it("shows each public item once in deadline order and distinguishes readiness evidence", async () => {
    const user = userEvent.setup();
    const adapter = memoryAdapter({
      profile: { ...createDemoProfile(), educationLevel: "D3" },
      savedIds: [
        "demo-beasiswa-tukar-ruang-belajar",
        "demo-lomba-esai-sains-warga",
        "demo-lomba-ide-kota-teduh",
        "demo-lomba-ide-kota-teduh",
        "demo-draf-arus-inovasi",
      ],
    });

    render(<StudentDemoProvider adapter={adapter}><SavedOpportunitiesPage /></StudentDemoProvider>);

    const list = within(screen.getByRole("list", { name: "Daftar peluang tersimpan" }));
    expect(list.getAllByRole("heading", { level: 2 }).map((item) => item.textContent)).toEqual([
      "Kompetisi Ide Kota Teduh",
      "Beasiswa Tukar Ruang Belajar",
      "Lomba Esai Sains Warga",
    ]);
    const urgent = within(list.getByRole("article", { name: "Kompetisi Ide Kota Teduh" }));
    expect(urgent.getByText("Sisa 5 Hari")).toBeVisible();
    expect(urgent.getByText("4 Desember 2026")).toBeVisible();
    expect(urgent.getByText("Dokumen belum terkonfirmasi")).toBeVisible();
    expect(urgent.getByText("Ringkasan gagasan")).toBeVisible();
    expect(urgent.getByText("Kriteria belum diketahui")).toBeVisible();

    const unmet = within(list.getByRole("article", { name: "Beasiswa Tukar Ruang Belajar" }));
    expect(unmet.getByText("Kurang kriteria")).toBeVisible();
    expect(unmet.getByText("Jenjang S1")).toBeVisible();
    expect(list.getByText("Sudah Tutup")).toBeVisible();
    expect(list.queryByText("Siap daftar")).not.toBeInTheDocument();

    await user.click(urgent.getByRole("button", { name: "Hapus Kompetisi Ide Kota Teduh dari daftar tersimpan" }));
    expect(unmet.getByRole("button", { name: "Hapus Beasiswa Tukar Ruang Belajar dari daftar tersimpan" })).toHaveFocus();
    expect(screen.getByRole("status")).toHaveTextContent("2 peluang tersimpan");
  });
});
