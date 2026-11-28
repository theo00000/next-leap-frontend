import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { buttonClassName } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { DEMO_NOW, getPublicOpportunities } from "@/features/opportunities/data";
import { CATEGORY_LABELS } from "@/features/opportunities/model";
import { OpportunityCard } from "@/features/opportunities/opportunity-card";
import { formatDate, getRegistrationState } from "@/features/opportunities/presentation";
import { categoryLinks, studentAccessHref } from "@/features/student/student-links";

export default function StudentHomePage() {
  const latest = getPublicOpportunities(DEMO_NOW)
    .filter((opportunity) => getRegistrationState(opportunity, DEMO_NOW).status !== "closed")
    .sort((left, right) => Date.parse(right.publishedAt) - Date.parse(left.publishedAt))
    .slice(0, 6);

  return (
    <>
      <section aria-labelledby="jelajahi-heading" className="relative isolate overflow-hidden bg-surface-hero">
        <div aria-hidden="true" className="pointer-events-none absolute -top-24 -right-24 -z-10 size-96 rounded-full bg-match-surface/65 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-20 -left-20 -z-10 size-80 rounded-full bg-match-surface/65 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute top-12 -left-10 -z-10 h-14 w-36 rounded-full bg-border" />
        <Container className="flex flex-col items-center py-8 text-center md:py-10">
          <Badge>Katalog demo mahasiswa</Badge>
          <h1 id="jelajahi-heading" className="mt-3 max-w-4xl text-hero-mobile leading-[1.10] font-bold tracking-tight text-balance lg:text-hero">
            Temukan Peluang Baru, Raih <span className="underline decoration-primary decoration-[0.12em] underline-offset-[0.12em]">Masa Depanmu</span>
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-pretty text-muted-foreground sm:text-lead">
            Jelajahi lomba, beasiswa, dan program upskilling dalam satu katalog.
          </p>
          <a href="#peluang-terbaru" className={buttonClassName("primary", "mt-4")}>Jelajahi peluang <span aria-hidden="true">↓</span></a>

          <aside aria-label="Rekomendasi mahasiswa" className="mt-5 flex w-full max-w-3xl flex-wrap items-center justify-between gap-x-4 rounded-card bg-match-surface px-4 py-2 text-left sm:px-5">
            <p className="text-sm font-semibold">Coba rekomendasi Top Picks dengan profil demo.</p>
            <Link href={studentAccessHref} className="inline-flex min-h-10 shrink-0 items-center rounded-control text-sm font-bold text-foreground underline decoration-primary decoration-2 underline-offset-4 hover:text-secondary focus-visible:text-secondary">
              Masuk atau coba demo <span aria-hidden="true" className="ml-1">→</span>
            </Link>
          </aside>
        </Container>
      </section>

      <section id="peluang-terbaru" aria-labelledby="peluang-terbaru-heading" tabIndex={-1} className="scroll-mt-4 bg-surface-hero/55">
        <Container className="pt-8 pb-12 lg:pt-10 lg:pb-16">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="peluang-terbaru-heading" className="text-section-mobile font-bold tracking-tight sm:text-section">Jelajahi Peluang Terbaru</h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                Katalog fiktif dengan tanggal simulasi {formatDate(new Date(DEMO_NOW).toISOString())}. Pendaftaran belum tersedia.
              </p>
            </div>
            <a href="#kategori-peluang" className="inline-flex min-h-10 items-center gap-2 rounded-control text-sm font-bold text-secondary underline-offset-4 hover:underline focus-visible:underline">
              Semua kategori <span aria-hidden="true">→</span>
            </a>
          </div>
          <ul role="list" className="opportunity-card-grid grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8 lg:[--opportunity-card-row-gap:2rem]" aria-label="Peluang demo terbaru">
            {latest.map((opportunity) => (
              <li key={opportunity.id} className="min-w-0">
                <OpportunityCard opportunity={opportunity} now={DEMO_NOW} />
              </li>
            ))}
          </ul>
          <div className="mt-10 text-center">
            <a href="#kategori-peluang" className={buttonClassName("secondary")}>Pilih kategori peluang <span aria-hidden="true">→</span></a>
          </div>
        </Container>
      </section>

      <section id="kategori-peluang" aria-labelledby="kategori-heading" tabIndex={-1} className="scroll-mt-4">
        <Container className="py-12 lg:py-16">
          <h2 id="kategori-heading" className="text-section-mobile font-bold tracking-tight sm:text-section">Jelajahi berdasarkan kategori</h2>
          <ul role="list" className="mt-6 grid gap-4 md:grid-cols-3 lg:gap-6">
            {categoryLinks.map(({ href, category, title, description, viewAll }) => (
              <li key={href} className="min-w-0">
                <Link href={href} className="group flex h-full flex-col items-start rounded-card border border-border bg-surface p-5 hover:border-control-border hover:bg-surface-hero focus-visible:border-control-border focus-visible:bg-surface-hero">
                  <Badge variant={category}>{CATEGORY_LABELS[category]}</Badge>
                  <h3 className="mt-3 font-heading text-xl font-bold">{title}</h3>
                  <p className="mt-2 grow text-sm leading-relaxed text-muted-foreground">{description}</p>
                  <span className="mt-4 text-sm font-bold text-secondary underline-offset-4 group-hover:underline group-focus-visible:underline">{viewAll} <span aria-hidden="true">→</span></span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="akses-heading" className="bg-surface-hero">
        <Container className="py-8">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-card border border-border bg-surface p-5">
            <div>
              <h2 id="akses-heading" className="text-xl font-bold">Akses akun mahasiswa</h2>
              <p className="mt-1 text-sm text-muted-foreground">Lihat pilihan masuk atau coba fitur mahasiswa dengan profil fiktif.</p>
            </div>
            <Link href={studentAccessHref} className="inline-flex min-h-10 items-center rounded-control text-sm font-bold text-secondary underline-offset-4 hover:underline focus-visible:underline">Ke halaman masuk</Link>
          </div>
        </Container>
      </section>
    </>
  );
}
