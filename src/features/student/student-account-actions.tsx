"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ButtonLink } from "@/components/ui/button";
import { useStudentDemo } from "./demo/provider";
import { studentAccessHref } from "./student-links";

const demoLinks = [
  { href: "/", label: "Jelajahi" },
  { href: "/saved", label: "Peluang tersimpan" },
  { href: "/demo-catalog", label: "Katalog demo mahasiswa" },
  { href: "/profile", label: "Profil demo" },
];

export function StudentAccountActions() {
  const pathname = usePathname();
  const router = useRouter();
  const { active, exitDemo, profile } = useStudentDemo();

  if (!active) {
    return (
      <>
        <Link href={studentAccessHref} aria-current={pathname === studentAccessHref ? "page" : undefined} className="inline-flex min-h-10 items-center rounded-control px-2 text-sm font-bold text-secondary underline-offset-4 hover:bg-surface-hero hover:underline focus-visible:underline aria-[current=page]:bg-surface-hero aria-[current=page]:underline sm:px-3">
          Masuk
        </Link>
        <ButtonLink href={`${studentAccessHref}#demo-mahasiswa`} className="px-4! text-sm!">Coba demo</ButtonLink>
      </>
    );
  }

  const initials = profile.displayName.trim().split(/\s+/u).slice(0, 2).map((word) => word[0]).join("").toUpperCase();

  return (
    <details key={pathname} className="group relative z-20">
      <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 rounded-full border border-border bg-surface ps-1.5 pe-3 text-sm font-semibold motion-safe:transition-colors hover:border-control-border group-open:border-control-border [&::-webkit-details-marker]:hidden">
        <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full border border-secondary/25 bg-match-surface font-heading text-sm font-bold text-foreground">{initials}</span>
        Mode demo <span aria-hidden="true">▾</span>
      </summary>
      <div className="absolute end-0 top-full mt-2 w-56 rounded-card border border-border bg-surface p-2 shadow-floating">
        {demoLinks.map(({ href, label }) => (
          <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} className="flex min-h-10 items-center rounded-control px-3 text-sm font-semibold hover:bg-surface-hero focus-visible:bg-surface-hero aria-[current=page]:bg-match-surface">
            {label}
          </Link>
        ))}
        <button
          type="button"
          onClick={() => { exitDemo(); router.push("/"); }}
          className="mt-1 flex min-h-10 w-full items-center rounded-control border-t border-border px-3 text-left text-sm font-semibold text-secondary hover:bg-surface-hero focus-visible:bg-surface-hero"
        >
          Keluar demo
        </button>
        <p className="px-3 py-1 text-xs text-muted-foreground">Data demo mahasiswa di peramban ini akan dihapus.</p>
      </div>
    </details>
  );
}
