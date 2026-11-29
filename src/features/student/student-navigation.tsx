"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStudentDemo } from "./demo/provider";
import { categoryLinks } from "./student-links";

export function StudentNavigation() {
  const pathname = usePathname();
  const { active } = useStudentDemo();
  const startPage = active
    ? { href: "/top-picks", label: "Top Picks" }
    : { href: "/", label: "Jelajahi" };
  const navigation = [startPage, ...categoryLinks];

  return (
    <nav
      aria-label="Navigasi mahasiswa"
      className="col-span-2 row-start-2 flex min-w-0 flex-wrap items-center gap-x-1 gap-y-1 sm:justify-center lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:gap-x-2"
    >
      {navigation.map(({ href, label }) => {
        const active = pathname === href;

        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-10 items-center rounded-control px-2 text-xs font-semibold underline-offset-4 motion-safe:transition-colors hover:underline focus-visible:underline sm:px-3 sm:text-sm ${
              active
                ? "bg-match-surface text-foreground"
                : "text-muted-foreground hover:bg-match-surface/65 hover:text-foreground focus-visible:bg-match-surface/65 focus-visible:text-foreground"
            }`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
