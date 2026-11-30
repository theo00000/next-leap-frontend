"use client";

import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { useStudentDemo } from "./demo/provider";

export function StudentDemoGate({ children }: { children: ReactNode }) {
  const { hydrated, active } = useStudentDemo();

  if (!hydrated) {
    return <Container className="py-10"><p role="status">Memeriksa mode demo…</p></Container>;
  }

  if (active) return children;

  return (
    <Container className="py-10 md:py-16">
      <Card className="mx-auto max-w-xl space-y-4 p-6">
        <h1 className="text-section-mobile font-bold">Demo mahasiswa</h1>
        <p className="leading-relaxed text-muted-foreground">Mulai demo dengan profil fiktif untuk mencoba fitur mahasiswa.</p>
        <div className="flex flex-wrap gap-4">
          <ButtonLink href="/login#demo-mahasiswa">Coba demo</ButtonLink>
          <ButtonLink href="/" variant="secondary">Kembali ke Jelajahi</ButtonLink>
        </div>
      </Card>
    </Container>
  );
}
