import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import CompetitionPage from "@/app/(student)/competition/page";
import ScholarshipPage from "@/app/(student)/scholarship/page";
import UpskillingPage from "@/app/(student)/upskilling/page";

function getResultTitles() {
  return within(screen.getByRole("list", { name: "Daftar peluang" }))
    .getAllByRole("heading", { level: 3 })
    .map((heading) => heading.textContent);
}

describe("public category listings", () => {
  it("orders competition cards by nearest deadline and only shows closed records on request", async () => {
    const user = userEvent.setup();
    render(<CompetitionPage />);

    expect(screen.getByRole("heading", { name: "Competition", level: 1 })).toBeVisible();
    expect(screen.getByText(/Data demo/)).toBeVisible();
    expect(getResultTitles()).toEqual([
      "Kompetisi Ide Kota Teduh",
      "Liga Studi Kasus Usaha Sirkular",
      "Tantangan Rancang Aplikasi Kampus",
    ]);
    expect(
      screen.getByRole("link", { name: "Lihat detail Kompetisi Ide Kota Teduh" }),
    ).toHaveAttribute("href", "/opportunities/demo-lomba-ide-kota-teduh");
    expect(screen.queryByRole("heading", { name: "Lomba Esai Sains Warga" })).not.toBeInTheDocument();

    const deadline = screen.getByRole("combobox", { name: "Status tenggat" });
    await user.selectOptions(deadline, "all");
    expect(screen.getByRole("heading", { name: "Lomba Esai Sains Warga" })).toBeVisible();
    expect(screen.queryByRole("heading", { name: "Kompetisi Arus Inovasi" })).not.toBeInTheDocument();

    await user.selectOptions(deadline, "urgent");
    expect(getResultTitles()).toEqual(["Kompetisi Ide Kota Teduh"]);
  });

  it("combines competition subcategory and theme, announces no matches, and resets both", async () => {
    const user = userEvent.setup();
    render(<CompetitionPage />);

    const subcategory = screen.getByRole("combobox", { name: "Subkategori" });
    const theme = screen.getByRole("combobox", { name: "Tema" });
    await user.tab();
    expect(subcategory).toHaveFocus();

    await user.selectOptions(theme, "SDGs");
    expect(getResultTitles()).toEqual([
      "Kompetisi Ide Kota Teduh",
      "Liga Studi Kasus Usaha Sirkular",
    ]);
    await user.selectOptions(subcategory, "Business Case & Plan");
    expect(getResultTitles()).toEqual(["Liga Studi Kasus Usaha Sirkular"]);

    await user.selectOptions(theme, "Teknologi");
    expect(screen.getByRole("status")).toHaveTextContent("0 peluang");
    expect(screen.getByRole("heading", { name: "Tidak ada peluang yang cocok" })).toBeVisible();

    const reset = screen.getByRole("button", { name: "Atur ulang filter" });
    await user.click(reset);
    expect(reset).toHaveFocus();
    expect(subcategory).toHaveValue("");
    expect(theme).toHaveValue("");
    expect(screen.getByRole("status")).toHaveTextContent("3 peluang");
  });

  it("combines scholarship type and registration status", async () => {
    const user = userEvent.setup();
    render(<ScholarshipPage />);

    expect(screen.getByRole("heading", { name: "Scholarship", level: 1 })).toBeVisible();
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Tipe beasiswa" }),
      "Funding Kuliah On-Going",
    );
    expect(getResultTitles()).toEqual(["Beasiswa Ruang Tumbuh"]);

    await user.selectOptions(screen.getByRole("combobox", { name: "Status tenggat" }), "closed");
    expect(getResultTitles()).toEqual(["Beasiswa Awal Semester"]);
  });

  it("combines upskilling program, delivery, competency, and event date", async () => {
    const user = userEvent.setup();
    render(<UpskillingPage />);

    expect(screen.getByRole("heading", { name: "Upskilling", level: 1 })).toBeVisible();
    await user.selectOptions(screen.getByRole("combobox", { name: "Jenis program" }), "Bootcamp Intensif");
    expect(getResultTitles()).toEqual([
      "Bootcamp Data untuk Cerita",
      "Bootcamp Riset Produk Digital",
    ]);

    await user.selectOptions(screen.getByRole("combobox", { name: "Format pelaksanaan" }), "Hybrid");
    await user.selectOptions(screen.getByRole("combobox", { name: "Bidang kompetensi" }), "Product Management & AI");
    expect(getResultTitles()).toEqual(["Bootcamp Riset Produk Digital"]);

    const eventDate = screen.getByRole("combobox", { name: "Tanggal pelaksanaan" });
    await user.selectOptions(eventDate, screen.getByRole("option", { name: "12 Desember 2026" }));
    expect(screen.getByRole("status")).toHaveTextContent("0 peluang");
    await user.selectOptions(eventDate, screen.getByRole("option", { name: "19 Desember 2026" }));
    expect(getResultTitles()).toEqual(["Bootcamp Riset Produk Digital"]);
  });
});
