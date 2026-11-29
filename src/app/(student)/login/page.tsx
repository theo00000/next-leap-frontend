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
      <Container className="py-5 sm:py-8">
        <div className="mx-auto max-w-4xl space-y-3 sm:space-y-4">
          <Link href="/" className="inline-flex min-h-10 items-center gap-2 rounded-control text-sm font-semibold text-secondary hover:underline">
            <span aria-hidden="true">←</span> Kembali ke Jelajahi
          </Link>

          <Card className="space-y-5 p-4 sm:p-6 md:space-y-6 md:p-8">
            <div>
              <h1 className="text-section-mobile leading-tight font-bold sm:text-section">
                Masuk ke <span className="underline decoration-primary decoration-[0.12em] underline-offset-[0.12em]">Next Leap</span>
              </h1>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
                Temukan peluang sesuai minat dan bidang studimu, lalu simpan yang ingin kamu tinjau kembali.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 md:gap-5">
              <section id="demo-mahasiswa" tabIndex={-1} aria-labelledby="login-demo-heading" className="flex scroll-mt-4 flex-col rounded-card bg-match-surface p-4 sm:p-5">
                <h2 id="login-demo-heading" className="text-xl font-bold">Demo mahasiswa</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Coba alur dengan profil fiktif tanpa akun. Data demo mahasiswa disimpan di peramban ini dan dihapus saat kamu keluar dari demo.
                </p>
                <div className="mt-auto pt-4">
                  <StudentDemoEntry />
                </div>
              </section>

              <div className="space-y-2.5 rounded-card border border-border bg-surface-hero p-4 sm:p-5">
                <p id="status-akses-akun" className="text-sm leading-relaxed text-muted-foreground">Masuk dengan Google dan Apple belum tersedia.</p>
                <button type="button" disabled aria-describedby="status-akses-akun" className="flex min-h-12 w-full cursor-not-allowed items-center justify-center gap-3 rounded-control border border-control-border bg-surface px-3 text-sm font-semibold text-muted-foreground">
                  <Image src="/brand/google-oauth.svg" alt="" width={20} height={20} unoptimized />
                  Lanjutkan dengan Google
                </button>
                <button type="button" disabled aria-describedby="status-akses-akun" className="flex min-h-12 w-full cursor-not-allowed items-center justify-center gap-3 rounded-control bg-foreground/80 px-3 text-sm font-semibold text-surface">
                  <Image src="/brand/apple-oauth.svg" alt="" width={20} height={20} unoptimized />
                  Lanjutkan dengan Apple
                </button>
              </div>
            </div>

            <section id="informasi-legal" tabIndex={-1} aria-label="Informasi legal" className="scroll-mt-4 border-t border-border pt-3 text-sm leading-relaxed text-muted-foreground">
              Dokumen resmi Syarat &amp; Ketentuan dan Kebijakan Privasi belum tersedia.
            </section>
          </Card>

          <div className="grid gap-4 px-1 py-2 sm:grid-cols-2 sm:gap-6 sm:px-2">
            <div className="space-y-1">
              <h2 className="text-base font-bold">Rekomendasi sesuai minat</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">Lihat peluang contoh dan alasan peluang itu muncul di Top Picks.</p>
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-bold">Peluang yang bisa ditinjau kembali</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">Simpan peluang contoh dan lihat persyaratan yang bisa diperiksa.</p>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
