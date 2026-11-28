import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { StudentDemoEntry } from "@/features/student/student-demo-entry";

export const metadata: Metadata = { title: "Masuk mahasiswa | Next Leap" };

export default function StudentLoginPage() {
  return (
    <div className="bg-surface-hero">
      <Container className="py-8 sm:py-12">
        <div className="mx-auto max-w-2xl space-y-5">
          <Link href="/" className="inline-flex min-h-10 items-center gap-2 rounded-control text-sm font-semibold text-secondary hover:underline">
            <span aria-hidden="true">←</span> Kembali ke Jelajahi
          </Link>

          <Card className="space-y-6 p-5 sm:p-8 lg:p-10">
            <div>
              <h1 className="text-section-mobile leading-tight font-bold sm:text-section">
                Masuk ke <span className="underline decoration-primary decoration-[0.12em] underline-offset-[0.12em]">Next Leap</span>
              </h1>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
                Temukan peluang sesuai minat dan bidang studimu, lalu simpan yang ingin kamu tinjau kembali.
              </p>
            </div>

            <div className="space-y-3">
              <button type="button" disabled aria-describedby="status-akses-akun" className="flex min-h-14 w-full cursor-not-allowed items-center justify-center gap-3 rounded-primary border border-control-border bg-surface px-3 text-sm font-bold text-muted-foreground sm:text-base">
                <Image src="/brand/google-oauth.svg" alt="" width={24} height={24} unoptimized />
                Lanjutkan dengan Google
              </button>
              <button type="button" disabled aria-describedby="status-akses-akun" className="flex min-h-14 w-full cursor-not-allowed items-center justify-center gap-3 rounded-primary bg-foreground/80 px-3 text-sm font-bold text-surface sm:text-base">
                <Image src="/brand/apple-oauth.svg" alt="" width={24} height={24} unoptimized />
                Lanjutkan dengan Apple
              </button>
              <p id="status-akses-akun" className="text-sm leading-relaxed text-muted-foreground">Masuk dengan Google dan Apple belum tersedia.</p>
            </div>

            <section id="demo-mahasiswa" tabIndex={-1} aria-labelledby="login-demo-heading" className="scroll-mt-4 rounded-card bg-match-surface p-4 sm:p-5">
              <h2 id="login-demo-heading" className="text-xl font-bold">Demo mahasiswa</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                Coba alur dengan profil fiktif tanpa akun. Data demo disimpan di peramban ini dan dihapus saat kamu keluar dari demo.
              </p>
              <div className="mt-4">
                <StudentDemoEntry />
              </div>
            </section>

            <section id="informasi-legal" tabIndex={-1} aria-label="Informasi legal" className="scroll-mt-4 text-sm leading-relaxed text-muted-foreground">
              Dokumen resmi Syarat &amp; Ketentuan dan Kebijakan Privasi belum tersedia.
            </section>
          </Card>

          <div className="grid gap-3 sm:grid-cols-2">
            <Card className="space-y-1">
              <h2 className="text-base font-bold">Rekomendasi sesuai minat</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">Lihat peluang contoh dan alasan peluang itu muncul di Top Picks.</p>
            </Card>
            <Card className="space-y-1">
              <h2 className="text-base font-bold">Peluang yang bisa ditinjau kembali</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">Simpan peluang contoh dan lihat persyaratan yang bisa diperiksa.</p>
            </Card>
          </div>
        </div>
      </Container>
    </div>
  );
}
