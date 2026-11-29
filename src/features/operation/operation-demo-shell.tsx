"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { NextLeapWordmark } from "@/components/next-leap-wordmark";
import { Button, ButtonLink } from "@/components/ui/button";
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

function OperationNavigation() {
  const pathname = usePathname();

  return (
    <nav aria-label="Navigasi demo Operation" className="border-b border-border pb-4 lg:rounded-card lg:border lg:bg-surface lg:p-3">
      <ul role="list" className="flex flex-wrap gap-1.5 lg:flex-col">
        {menu.map(({ href, label }) => {
          const current = pathname === href ? "page" : href !== dashboard && pathname.startsWith(`${href}/`) ? "location" : undefined;

          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={current}
                className={`flex min-h-11 items-center rounded-control px-3 text-sm font-bold underline-offset-4 hover:underline focus-visible:underline ${current ? "bg-match-surface text-foreground" : "text-muted-foreground hover:bg-surface-hero"}`}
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
        <div className="mx-auto flex w-full max-w-content flex-wrap items-center justify-between gap-x-5 gap-y-2 px-4 py-3 md:px-8">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <Link href={dashboard} className="inline-flex rounded-control" aria-label="Dashboard Next Leap"><NextLeapWordmark /></Link>
            <div>
              <p className="text-sm font-bold">Mode demo Operation</p>
              <p className="text-xs text-muted-foreground">Data fiktif di peramban ini</p>
            </div>
          </div>
          <Button
            variant="secondary"
            onClick={() => {
              setOperationDemoAccess(false);
              router.replace("/operation/login");
            }}
            className="px-4"
          >
            Keluar demo
          </Button>
        </div>
      </header>
      <div className="mx-auto grid w-full max-w-content gap-5 px-4 py-5 md:px-8 md:py-7 lg:grid-cols-[13rem_minmax(0,1fr)] lg:items-start lg:gap-6">
        <OperationNavigation />
        <main id="operation-content" tabIndex={-1} className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
