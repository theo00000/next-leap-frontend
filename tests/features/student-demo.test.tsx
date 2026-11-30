import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { DEMO_NOW, getPublicOpportunities, getPublicOpportunity } from "@/features/opportunities/data";
import { createDemoProfile, getProfileCompleteness, hasRequiredAcademicFields } from "@/features/student/demo/model";
import { StudentDemoProvider, useStudentDemo } from "@/features/student/demo/provider";
import { recommendOpportunities } from "@/features/student/demo/recommendations";
import { STUDENT_DEMO_STORAGE_KEY } from "@/features/student/demo/storage";

describe("demo student profile", () => {
  it("requires the academic fields for personalization while keeping GPA optional", () => {
    const profile = createDemoProfile();
    expect(hasRequiredAcademicFields(profile)).toBe(false);
    expect(getProfileCompleteness(profile)).toEqual({ completed: 5, total: 6, percent: 83 });

    const completeProfile = { ...profile, semesterRange: "Sem 3–4" as const };
    expect(completeProfile.gpa).toBeNull();
    expect(hasRequiredAcademicFields(completeProfile)).toBe(true);
    expect(getProfileCompleteness(completeProfile)).toEqual({ completed: 6, total: 6, percent: 100 });
    expect(hasRequiredAcademicFields({ ...completeProfile, major: "  " })).toBe(false);
  });
});

describe("demo recommendations", () => {
  it("gives incomplete profiles an open, deadline-ordered list without personal reasons", () => {
    const recommendations = recommendOpportunities(getPublicOpportunities(), createDemoProfile(), DEMO_NOW);

    expect(recommendations[0]?.opportunity.id).toBe("demo-lomba-ide-kota-teduh");
    expect(recommendations.every(({ reason }) => reason === undefined)).toBe(true);
    expect(recommendations.map(({ opportunity }) => opportunity.id)).not.toContain("demo-lomba-esai-sains-warga");
  });

  it("uses actual interest and category overlap without claiming a qualification result", () => {
    const profile = { ...createDemoProfile(), semesterRange: "Sem 3–4" as const };
    const opportunities = getPublicOpportunities();
    const recommendations = recommendOpportunities(opportunities, profile, DEMO_NOW);

    expect(recommendations[0]).toMatchObject({
      opportunity: { id: "demo-upskilling-desain-antarmuka" },
      reason: "Topik sesuai minatmu: UI/UX Design. Kategori pilihanmu: Upskilling.",
    });
    expect(recommendations.find(({ opportunity }) => opportunity.id === "demo-beasiswa-ruang-tumbuh")?.reason).toBeUndefined();
    expect(recommendOpportunities([...opportunities].reverse(), profile, DEMO_NOW)).toEqual(recommendations);
  });

  it("never recommends private, not yet published, upcoming, or non-demo records", () => {
    const candidate = getPublicOpportunity("demo-lomba-ide-kota-teduh");
    if (!candidate) throw new Error("Missing candidate fixture");

    const profile = { ...createDemoProfile(), semesterRange: "Sem 3–4" as const };
    const recommendations = recommendOpportunities([
      { ...candidate, publicationStatus: "draft" },
      { ...candidate, publishedAt: "2026-12-01T08:00:00+07:00" },
      { ...candidate, registrationOpensAt: "2026-12-01T08:00:00+07:00" },
      { ...candidate, isDemo: false },
    ], profile, DEMO_NOW);

    expect(recommendations).toEqual([]);
  });
});

function DemoConsumer() {
  const { active, profile, savedIds, startDemo, saveProfile, toggleSaved, removeSaved, exitDemo } = useStudentDemo();
  const sampleId = "demo-lomba-ide-kota-teduh";

  return (
    <>
      <p role="status">{active ? `${profile.displayName} · ${profile.semesterRange} · ${savedIds.length} tersimpan` : "Pengunjung"}</p>
      <button onClick={startDemo}>Mulai demo</button>
      <button onClick={() => saveProfile({ ...profile, semesterRange: "Sem 3–4" })}>Simpan contoh</button>
      <button onClick={() => toggleSaved(sampleId)}>Ubah simpan</button>
      <button onClick={() => removeSaved(sampleId)}>Hapus simpan</button>
      <button onClick={exitDemo}>Keluar dari demo</button>
    </>
  );
}

describe("demo storage", () => {
  afterEach(() => window.localStorage.removeItem(STUDENT_DEMO_STORAGE_KEY));

  it("keeps guest actions out of storage and persists only the explicitly entered demo", async () => {
    const user = userEvent.setup();
    const view = render(<StudentDemoProvider><DemoConsumer /></StudentDemoProvider>);

    await user.click(screen.getByRole("button", { name: "Simpan contoh" }));
    await user.click(screen.getByRole("button", { name: "Ubah simpan" }));
    expect(screen.getByRole("status")).toHaveTextContent("Pengunjung");
    expect(window.localStorage.getItem(STUDENT_DEMO_STORAGE_KEY)).toBeNull();

    await user.click(screen.getByRole("button", { name: "Mulai demo" }));
    await user.click(screen.getByRole("button", { name: "Simpan contoh" }));
    await user.click(screen.getByRole("button", { name: "Ubah simpan" }));
    expect(screen.getByRole("status")).toHaveTextContent("Alya Demo · Sem 3–4 · 1 tersimpan");
    const raw = window.localStorage.getItem(STUDENT_DEMO_STORAGE_KEY);
    expect(raw).not.toBeNull();
    expect(Object.keys(JSON.parse(raw ?? "{}")).sort()).toEqual(["profile", "savedIds", "version"]);

    view.unmount();
    render(<StudentDemoProvider><DemoConsumer /></StudentDemoProvider>);
    expect(screen.getByRole("status")).toHaveTextContent("Alya Demo · Sem 3–4 · 1 tersimpan");
    await user.click(screen.getByRole("button", { name: "Hapus simpan" }));
    await user.click(screen.getByRole("button", { name: "Hapus simpan" }));
    expect(screen.getByRole("status")).toHaveTextContent("0 tersimpan");

    await user.click(screen.getByRole("button", { name: "Keluar dari demo" }));
    await user.click(screen.getByRole("button", { name: "Keluar dari demo" }));
    expect(screen.getByRole("status")).toHaveTextContent("Pengunjung");
    expect(window.localStorage.getItem(STUDENT_DEMO_STORAGE_KEY)).toBeNull();
  });

  it("recovers corrupt state and deduplicates reloaded bookmarks", () => {
    window.localStorage.setItem(STUDENT_DEMO_STORAGE_KEY, "not-json");
    const view = render(<StudentDemoProvider><DemoConsumer /></StudentDemoProvider>);
    expect(screen.getByRole("status")).toHaveTextContent("Pengunjung");
    view.unmount();

    window.localStorage.setItem(STUDENT_DEMO_STORAGE_KEY, JSON.stringify({
      version: 1,
      profile: createDemoProfile(),
      savedIds: ["demo-lomba-ide-kota-teduh", "demo-lomba-ide-kota-teduh"],
    }));
    render(<StudentDemoProvider><DemoConsumer /></StudentDemoProvider>);
    expect(screen.getByRole("status")).toHaveTextContent("1 tersimpan");
  });
});
