"use client";

import { useStudentDemo } from "./demo/provider";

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
      className="inline-flex size-12 shrink-0 items-center justify-center rounded-control border border-control-border bg-surface text-foreground hover:border-secondary hover:bg-surface-hero focus-visible:border-focus-ring motion-safe:transition-colors aria-pressed:border-primary-shadow aria-pressed:bg-match-surface"
    >
      <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
        <path d="M6 4h12v16l-6-4-6 4z" />
      </svg>
    </button>
  );
}
