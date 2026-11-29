import type { Opportunity } from "@/features/opportunities/model";
import type { StudentProfile } from "./model";

export type QualificationCriterion = {
  label: string;
  status: "met" | "not-met" | "unknown";
  kind: "academic" | "document" | "other";
};

// These comparisons correspond to explicit requirements in the fictional opportunity fixtures.
const educationRequirements = new Map([
  ["Mahasiswa aktif D3, D4, atau S1", { levels: ["D3", "D4", "S1"], label: "Jenjang D3, D4, atau S1", active: true }],
  ["Mahasiswa S1 atau S2", { levels: ["S1", "S2"], label: "Jenjang S1 atau S2", active: false }],
  ["Mahasiswa aktif S1", { levels: ["S1"], label: "Jenjang S1", active: true }],
]);

const documentRequirements = new Set([
  "Ringkasan gagasan",
  "Prototipe dan ringkasan cara penggunaan",
  "Ringkasan solusi kasus",
  "Transkrip nilai terakhir",
  "Esai singkat tentang kegiatan sosial",
  "Proposal penelitian",
  "Surat rekomendasi pembimbing",
  "Surat rekomendasi kampus",
]);

export function evaluateDemoQualification(
  opportunity: Opportunity,
  profile: StudentProfile,
): QualificationCriterion[] {
  if (!opportunity.isDemo) return [];

  return (opportunity.requirements ?? []).flatMap((requirement): QualificationCriterion[] => {
    const label = requirement.trim();
    if (!label) return [];

    const education = educationRequirements.get(label);
    if (education) {
      const level = profile.educationLevel;
      const status = level ? (education.levels.includes(level) ? "met" : "not-met") : "unknown";

      return [
        { label: education.label, status, kind: "academic" },
        { label: education.active ? "Status mahasiswa aktif" : "Status mahasiswa", status: "unknown", kind: "academic" },
      ];
    }

    if (label === "Mahasiswa aktif") {
      return [{ label: "Status mahasiswa aktif", status: "unknown", kind: "academic" }];
    }

    return [{ label, status: "unknown", kind: documentRequirements.has(label) ? "document" : "other" }];
  });
}
