"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { NextLeapWordmark } from "@/components/next-leap-wordmark";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { setOperationDemoAccess, useOperationDemoAccess } from "./demo-access";

const dashboard = "/operation/demo";
const menu = [
  { href: dashboard, label: "Dashboard" },
  { href: "/operation/demo/input", label: "Input Peluang" },
  { href: "/operation/demo/opportunities", label: "Kelola Data Peluang" },
  { href: "/operation/demo/audit-trail", label: "Audit Trail" },
];

function OperationNavigation({ pathname }: { pathname: string }) {
  return (
    <nav aria-label="Navigasi demo Operation" className="min-w-0 border-b border-border pb-2 lg:sticky lg:top-5 lg:rounded-card lg:border lg:bg-surface lg:p-2">
      <ul role="list" className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-1">
        {menu.map(({ href, label }) => {
          const current = pathname === href ? "page" : href !== dashboard && pathname.startsWith(`${href}/`) ? "location" : undefined;

          return (
            <li key={href} className="min-w-0">
              <Link
                href={href}
                aria-current={current}
                className={`flex h-full min-h-11 items-center rounded-control border-s-2 px-3 py-2 text-sm leading-snug font-semibold underline-offset-4 ${current ? "border-primary bg-match-surface text-foreground underline decoration-2" : "border-transparent text-muted-foreground hover:bg-surface hover:underline focus-visible:bg-surface focus-visible:underline lg:hover:bg-surface-hero"}`}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function OperationDemoShell({ children }: { children: ReactNode }) {
  const access = useOperationDemoAccess();
  const router = useRouter();
  const pathname = usePathname();
  const editing = pathname.startsWith("/operation/demo/input/");

  if (access !== "active") {
    return (
      <main className="flex-1 bg-surface-hero">
        <Container className="py-8 md:py-12">
          <Card className="mx-auto max-w-xl space-y-4 p-5 sm:p-7">
            <h1 className="text-section-mobile leading-tight font-bold">Demo Operation</h1>
            {access === "loading" ? <p role="status">Memeriksa mode demo…</p> : (
              <>
                <p className="text-sm leading-relaxed text-muted-foreground">Mulai demo Operation dari halaman masuk untuk mengelola data peluang fiktif.</p>
                <ButtonLink href="/operation/login#demo-operation">Ke halaman masuk Operation</ButtonLink>
              </>
            )}
          </Card>
        </Container>
      </main>
    );
  }

  return (
    <div className="flex-1 bg-surface-hero">
      <a href="#operation-content" className="sr-only z-20 rounded-control bg-surface px-4 py-2 font-semibold text-secondary focus:not-sr-only focus:absolute focus:top-2 focus:left-4">
        Lewati ke konten
      </a>
      <header className="border-b border-border bg-surface">
        <div className="mx-auto grid w-full max-w-content grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 px-4 py-2 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-x-4 md:px-8">
          <Link href={dashboard} className="col-start-1 row-start-1 inline-flex w-fit rounded-control" aria-label="Dashboard Next Leap"><NextLeapWordmark /></Link>
          <div className="col-span-2 col-start-1 row-start-2 flex min-w-0 flex-wrap items-baseline gap-x-2 sm:col-span-1 sm:col-start-2 sm:row-start-1">
            <p className="text-sm font-bold">Mode demo Operation</p>
            <p className="text-xs text-muted-foreground">Data fiktif di peramban ini</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setOperationDemoAccess(false);
              router.replace("/operation/login");
            }}
            className="col-start-2 row-start-1 inline-flex min-h-11 items-center justify-self-end rounded-control px-3 text-sm font-semibold text-secondary underline-offset-4 hover:bg-surface-hero hover:underline focus-visible:underline sm:col-start-3"
          >
            Keluar demo
          </button>
        </div>
      </header>
      <div className="mx-auto grid w-full max-w-content gap-4 px-4 py-3 md:px-8 md:py-5 lg:grid-cols-[12rem_minmax(0,1fr)] lg:items-start lg:gap-6">
        <OperationNavigation pathname={pathname} />
        <main id="operation-content" tabIndex={-1} className="min-w-0">
          {editing && (
            <nav aria-label="Jejak navigasi Operation" className="mb-2 flex flex-wrap items-center gap-x-2 text-sm">
              <Link href="/operation/demo/input" className="inline-flex min-h-10 items-center rounded-control font-semibold text-secondary underline underline-offset-4">Input Peluang</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page" className="text-muted-foreground">Edit peluang</span>
            </nav>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
