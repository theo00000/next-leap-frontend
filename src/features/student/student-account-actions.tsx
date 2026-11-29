"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ButtonLink } from "@/components/ui/button";
import { useStudentDemo } from "./demo/provider";
import { studentAccessHref } from "./student-links";

export function StudentAccountActions() {
  const pathname = usePathname();
  const router = useRouter();
  const { active, exitDemo } = useStudentDemo();

  if (!active) {
    return (
      <>
        <Link href={studentAccessHref} className="inline-flex min-h-10 items-center rounded-control px-2.5 text-sm font-bold text-secondary hover:bg-surface-hero">
          Masuk
        </Link>
        <ButtonLink href={`${studentAccessHref}#demo-mahasiswa`}>Coba demo</ButtonLink>
      </>
    );
  }

  return (
    <details key={pathname} className="relative z-20">
      <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 rounded-control bg-match-surface px-3 text-sm font-bold [&::-webkit-details-marker]:hidden">
        Mode demo <span aria-hidden="true">▾</span>
      </summary>
      <div className="absolute end-0 top-full mt-2 min-w-52 rounded-card border border-border bg-surface p-2 shadow-floating">
        <Link href="/" className="flex min-h-10 items-center rounded-control px-3 text-sm font-semibold hover:bg-surface-hero focus-visible:bg-surface-hero">
          Jelajahi
        </Link>
        <Link href="/saved" className="flex min-h-10 items-center rounded-control px-3 text-sm font-semibold hover:bg-surface-hero focus-visible:bg-surface-hero">
          Peluang tersimpan
        </Link>
        <Link href="/demo-catalog" className="flex min-h-10 items-center rounded-control px-3 text-sm font-semibold hover:bg-surface-hero focus-visible:bg-surface-hero">
          Katalog demo mahasiswa
        </Link>
        <Link href="/profile" className="flex min-h-10 items-center rounded-control px-3 text-sm font-semibold hover:bg-surface-hero focus-visible:bg-surface-hero">
          Profil demo
        </Link>
        <button
          type="button"
          onClick={() => { exitDemo(); router.push("/"); }}
          className="flex min-h-10 w-full items-center rounded-control px-3 text-left text-sm font-semibold text-secondary hover:bg-surface-hero focus-visible:bg-surface-hero"
        >
          Keluar demo
        </button>
        <p className="px-3 py-1 text-xs text-muted-foreground">Data demo di peramban ini akan dihapus.</p>
      </div>
    </details>
  );
}
