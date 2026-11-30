import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import StudentLayout from "@/app/(student)/layout";
import StudentHomePage from "@/app/(student)/page";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push: vi.fn() }) }));

describe("Jelajahi", () => {
  it("shows the newest public demo cards in publication order", () => {
    render(<StudentHomePage />);

    const latest = within(screen.getByRole("list", { name: "Peluang demo terbaru" }));
    expect(latest.getAllByRole("heading", { level: 3 }).map((item) => item.textContent)).toEqual([
      "Kompetisi Ide Kota Teduh",
      "Beasiswa Ruang Tumbuh",
      "Bootcamp Data untuk Cerita",
      "Tantangan Rancang Aplikasi Kampus",
      "Beasiswa Riset Pesisir",
      "Webinar Dasar Desain Antarmuka",
    ]);
    expect(screen.getByText(/Katalog fiktif dengan tanggal simulasi/)).toBeVisible();
  });

  it("gives guests working destinations for discovery and account information", () => {
    render(<StudentLayout><StudentHomePage /></StudentLayout>);

    const header = within(screen.getByRole("banner"));
    expect(header.getByRole("link", { name: "Jelajahi" })).toHaveAttribute("aria-current", "page");
    expect(header.getByRole("link", { name: "Masuk" })).toHaveAttribute("href", "/login");
    expect(header.getByRole("link", { name: "Coba demo" })).toHaveAttribute("href", "/login#demo-mahasiswa");
    expect(screen.getByText(/profil fiktif/)).toBeVisible();
    expect(screen.getByRole("link", { name: /Lihat semua lomba/ })).toHaveAttribute("href", "/competition");
    expect(screen.getByRole("link", { name: /Lihat semua beasiswa/ })).toHaveAttribute("href", "/scholarship");
    expect(screen.getByRole("link", { name: /Lihat semua program upskilling/ })).toHaveAttribute("href", "/upskilling");
  });
});
