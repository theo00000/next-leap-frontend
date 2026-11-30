import type { Metadata } from "next";
import Link from "next/link";
import { NextLeapWordmark } from "@/components/next-leap-wordmark";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { OperationDemoEntry, OperationLoginFields } from "@/features/operation/operation-login-controls";

export const metadata: Metadata = { title: "Masuk Operation | Next Leap" };

export default function OperationLoginPage() {
  return (
    <main className="flex-1 bg-surface-hero">
      <Container className="py-5 md:py-8">
        <div className="mx-auto max-w-4xl">
          <Link href="/" className="inline-flex rounded-control"><NextLeapWordmark /></Link>
          <div className="mt-3 space-y-2 border-b border-border pb-4">
            <h1 className="text-section-mobile leading-tight font-bold md:text-[2rem]">Masuk ke Portal Operation</h1>
            <p className="text-sm leading-relaxed text-muted-foreground">Portal pengelolaan peluang untuk tim internal Next Leap.</p>
          </div>
          <div className="mt-4 grid items-start gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
            <section id="demo-operation" aria-labelledby="operation-demo-heading" className="space-y-3 rounded-card border border-border bg-match-surface p-4 sm:p-5">
              <h2 id="operation-demo-heading" className="text-xl leading-tight font-bold">Demo Operation</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Coba menyiapkan, meninjau, dan menyimulasikan publikasi peluang fiktif di peramban ini. Demo dapat dibuka tanpa akun.
              </p>
              <OperationDemoEntry />
            </section>
            <Card className="space-y-4 p-4 sm:p-5">
              <OperationLoginFields />
              <p className="text-sm text-muted-foreground">Lupa kata sandi? Layanan pemulihan belum tersedia.</p>
              <p className="border-t border-border pt-2 text-sm text-muted-foreground">
                Bukan tim Operation?{" "}
                <Link href="/login" className="inline-flex min-h-10 items-center font-semibold text-secondary underline underline-offset-4">
                  Masuk sebagai Mahasiswa
                </Link>
              </p>
            </Card>
          </div>
        </div>
      </Container>
    </main>
  );
}
