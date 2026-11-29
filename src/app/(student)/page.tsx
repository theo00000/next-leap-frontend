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
      <section aria-labelledby="jelajahi-heading" className="border-b border-border bg-surface-hero">
        <Container className="grid gap-4 py-7 md:gap-6 md:py-9 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-center lg:gap-10 xl:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-muted-foreground">Katalog demo mahasiswa</p>
            <h1 id="jelajahi-heading" className="mt-2 max-w-[42rem] text-hero-mobile leading-[1.1] font-bold tracking-tight text-pretty lg:text-hero">
              Temukan Peluang Baru, Raih <span className="underline decoration-primary decoration-[0.10em] underline-offset-[0.12em]">Masa Depanmu</span>
            </h1>
            <p className="mt-3 max-w-xl leading-relaxed text-pretty text-muted-foreground">
              Jelajahi lomba, beasiswa, dan program upskilling dalam satu katalog.
            </p>
            <a href="#peluang-terbaru" className={buttonClassName("primary", "mt-4")}>Jelajahi peluang <span aria-hidden="true">↓</span></a>
          </div>

          <aside aria-labelledby="jelajahi-top-picks" className="flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-card border border-border border-s-2 border-s-primary bg-surface px-4 py-2 sm:px-5 lg:flex-col lg:items-start lg:py-3">
            <div className="min-w-0">
              <h2 id="jelajahi-top-picks" className="text-base leading-tight font-bold">Top Picks</h2>
              <p className="mt-0.5 text-sm leading-snug text-muted-foreground">Rekomendasi dari profil demo.</p>
            </div>
            <Link href={studentAccessHref} className="inline-flex min-h-10 items-center gap-1 rounded-control text-sm font-semibold text-secondary underline-offset-4 hover:underline focus-visible:underline">
              Masuk atau coba demo <span aria-hidden="true">→</span>
            </Link>
          </aside>
        </Container>
      </section>

      <section id="peluang-terbaru" aria-labelledby="peluang-terbaru-heading" tabIndex={-1} className="scroll-mt-4">
        <Container className="py-7 md:py-9 lg:py-10">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-1 sm:mb-5">
            <div>
              <h2 id="peluang-terbaru-heading" className="text-section-mobile leading-tight font-bold tracking-tight sm:text-section">Jelajahi Peluang Terbaru</h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                Katalog fiktif dengan tanggal simulasi {formatDate(new Date(DEMO_NOW).toISOString())}. Pendaftaran belum tersedia.
              </p>
            </div>
            <a href="#kategori-peluang" className="inline-flex min-h-10 items-center gap-2 rounded-control text-sm font-bold text-secondary underline-offset-4 hover:underline focus-visible:underline">
              Semua kategori <span aria-hidden="true">→</span>
            </a>
          </div>
          <ul role="list" className="opportunity-card-grid grid gap-5 md:grid-cols-2 md:gap-6 lg:grid-cols-3" aria-label="Peluang demo terbaru">
            {latest.map((opportunity) => (
              <li key={opportunity.id} className="min-w-0">
                <OpportunityCard opportunity={opportunity} now={DEMO_NOW} />
              </li>
            ))}
          </ul>
          <div className="mt-7 text-center">
            <a href="#kategori-peluang" className={buttonClassName("secondary")}>Pilih kategori peluang <span aria-hidden="true">→</span></a>
          </div>
        </Container>
      </section>

      <section id="kategori-peluang" aria-labelledby="kategori-heading" tabIndex={-1} className="scroll-mt-4 border-y border-border bg-surface-hero">
        <Container className="py-8 md:py-10">
          <h2 id="kategori-heading" className="text-section-mobile leading-tight font-bold tracking-tight sm:text-section">Jelajahi berdasarkan kategori</h2>
          <ul role="list" className="mt-5 grid gap-4 md:grid-cols-3 lg:gap-6">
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

      <section aria-labelledby="akses-heading">
        <Container className="py-6 md:py-8">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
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
