"use client";

import { useStudentDemo } from "./demo/provider";
import { StudentIcon } from "./student-icon";

export function StudentBookmarkButton({ id, title }: { id: string; title: string }) {
  const { active, savedIds, toggleSaved } = useStudentDemo();

  if (!active) return null;

  const saved = savedIds.includes(id);

  return (
    <button
      type="button"
      aria-label={`Simpan ${title}`}
      aria-pressed={saved}
      title={saved ? "Hapus dari peluang tersimpan" : "Simpan peluang"}
      onClick={() => toggleSaved(id)}
      className="inline-flex size-12 shrink-0 items-center justify-center rounded-control border border-control-border bg-surface-hero text-foreground hover:border-secondary hover:text-secondary focus-visible:border-focus-ring motion-safe:transition-colors aria-pressed:border-primary-shadow aria-pressed:bg-match-surface aria-pressed:text-secondary"
    >
      <StudentIcon name="bookmark" filled={saved} />
    </button>
  );
}
