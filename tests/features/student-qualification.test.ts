import { describe, expect, it } from "vitest";
import { getPublicOpportunity } from "@/features/opportunities/data";
import { createDemoProfile } from "@/features/student/demo/model";
import { evaluateDemoQualification } from "@/features/student/demo/qualification";

function getFixture(id: string) {
  const opportunity = getPublicOpportunity(id);
  if (!opportunity) throw new Error(`Missing published fixture: ${id}`);
  return opportunity;
}

describe("demo qualification", () => {
  it("compares an explicit school level without assuming current enrollment or document readiness", () => {
    const opportunity = getFixture("demo-beasiswa-ruang-tumbuh");

    expect(evaluateDemoQualification(opportunity, createDemoProfile())).toEqual([
      { label: "Jenjang D3, D4, atau S1", status: "met", kind: "academic" },
      { label: "Status mahasiswa aktif", status: "unknown", kind: "academic" },
      { label: "Transkrip nilai terakhir", status: "unknown", kind: "document" },
      { label: "Esai singkat tentang kegiatan sosial", status: "unknown", kind: "document" },
    ]);
  });

  it("distinguishes a known level mismatch from a missing level", () => {
    const opportunity = getFixture("demo-beasiswa-tukar-ruang-belajar");
    const profile = createDemoProfile();

    expect(evaluateDemoQualification(opportunity, { ...profile, educationLevel: "D3" })[0]).toEqual({
      label: "Jenjang S1",
      status: "not-met",
      kind: "academic",
    });
    expect(evaluateDemoQualification(opportunity, { ...profile, educationLevel: "" })[0]).toEqual({
      label: "Jenjang S1",
      status: "unknown",
      kind: "academic",
    });
  });

  it("leaves unstructured requirements and fields without fixture comparisons unknown", () => {
    const opportunity = getFixture("demo-lomba-ide-kota-teduh");
    const requirements = ["IPK minimal 3,25", "Semester 3–4", "Jurusan Sistem Informasi"];
    const profile = { ...createDemoProfile(), semesterRange: "Sem 3–4" as const, gpa: 4 };

    expect(evaluateDemoQualification({ ...opportunity, requirements }, profile)).toEqual(
      requirements.map((label) => ({ label, status: "unknown", kind: "other" })),
    );
    expect(evaluateDemoQualification(opportunity, profile)).toContainEqual({
      label: "Tim berisi dua hingga tiga orang",
      status: "unknown",
      kind: "other",
    });
  });

  it("returns no assessed criteria for missing requirements or a non-demo opportunity", () => {
    const opportunity = getFixture("demo-upskilling-desain-antarmuka");
    const profile = createDemoProfile();

    expect(evaluateDemoQualification(opportunity, profile)).toEqual([]);
    expect(evaluateDemoQualification({ ...opportunity, isDemo: false, requirements: ["Mahasiswa aktif S1"] }, profile)).toEqual([]);
  });
});
