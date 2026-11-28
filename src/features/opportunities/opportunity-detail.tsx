import Link from "next/link";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import type { Opportunity } from "./model";
import {
  OpportunityDeadline,
  OpportunityPoster,
  OpportunityPricing,
  opportunityMetadata,
} from "./opportunity-summary";
import { formatDate, getDisplayPrice, getRegistrationState } from "./presentation";

const categoryPageLabels = {
  competition: "Competition",
  scholarship: "Scholarship",
  upskilling: "Upskilling",
};

function registrationAction(
  opportunity: Opportunity,
  status: ReturnType<typeof getRegistrationState>["status"],
) {
  if (status === "closed") return { notice: "Pendaftaran sudah ditutup." };
  if (status === "upcoming") return { notice: "Pendaftaran belum dibuka." };
  if (opportunity.isDemo) return { notice: "Pendaftaran tidak tersedia untuk peluang contoh." };

  const { registrationUrl } = opportunity;
  if (registrationUrl && URL.canParse(registrationUrl) && new URL(registrationUrl).protocol === "https:") {
    return { href: registrationUrl };
  }

  return { notice: "Tautan pendaftaran belum tersedia." };
}

export function OpportunityDetail({ opportunity, now }: { opportunity: Opportunity; now: number }) {
  const registration = getRegistrationState(opportunity, now);
  const price = getDisplayPrice(opportunity, now);
  const action = registrationAction(opportunity, registration.status);
  const categoryPageLabel = categoryPageLabels[opportunity.category];
  const categoryHref = `/${opportunity.category}`;
  const schedule = [
    ...(opportunity.registrationOpensAt
      ? [{ label: "Pendaftaran dibuka", date: opportunity.registrationOpensAt }]
      : []),
    { label: "Batas akhir pendaftaran", date: opportunity.registrationDeadline },
    ...(opportunity.category === "upskilling"
      ? [{ label: "Pelaksanaan", date: opportunity.eventDate }]
      : []),
    ...(opportunity.schedule ?? []),
  ].sort((left, right) => Date.parse(left.date) - Date.parse(right.date));

  return (
    <Container className="py-6 md:py-10">
      <nav aria-label="Jejak navigasi">
        <ol className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm">
          <li><Link href="/" className="inline-flex min-h-10 items-center text-secondary underline">Jelajahi</Link></li>
          <li className="flex items-center gap-3">
            <span aria-hidden="true">/</span>
            <Link href={categoryHref} className="inline-flex min-h-10 items-center text-secondary underline">
              {categoryPageLabel}
            </Link>
          </li>
          <li aria-current="page" className="min-w-0 text-muted-foreground wrap-anywhere">
            <span aria-hidden="true" className="mr-3">/</span>{opportunity.title}
          </li>
        </ol>
      </nav>
      <Link
        href={categoryHref}
        className="mb-4 inline-flex min-h-12 items-center gap-2 font-semibold text-secondary underline"
      >
        <span aria-hidden="true">←</span> Kembali ke {categoryPageLabel}
      </Link>

      <article className="grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-8">
        <div className="w-full max-w-[17rem] justify-self-center sm:max-w-sm md:row-span-2">
          <OpportunityPoster
            opportunity={opportunity}
            registration={registration}
            sizes="(min-width: 40rem) 24rem, (min-width: 19rem) 17rem, calc(100vw - 2rem)"
          />
        </div>
        <header className="min-w-0 space-y-3 self-start">
          {opportunity.isDemo && <p className="text-sm font-semibold text-muted-foreground">Peluang contoh</p>}
          <p className="text-sm font-semibold text-muted-foreground">{opportunityMetadata(opportunity)}</p>
          <h1 className="text-section-mobile leading-tight font-bold wrap-anywhere md:text-section">
            {opportunity.title}
          </h1>
          <p className="text-muted-foreground wrap-anywhere">{opportunity.organizer}</p>
          <OpportunityDeadline deadline={opportunity.registrationDeadline} />
          <OpportunityPricing
            price={price}
            funding={opportunity.category === "scholarship" ? opportunity.funding : undefined}
          />
        </header>
        <aside
          aria-label="Pendaftaran"
          className="sticky inset-x-0 bottom-0 z-10 order-last -mx-4 space-y-2 self-start border-t border-border bg-surface/80 px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] backdrop-blur-sm md:static md:order-none md:mx-0 md:rounded-card md:border md:bg-surface md:p-4 md:backdrop-blur-none"
        >
          {action.href ? (
            <ButtonLink href={action.href} className="w-full sm:w-auto">Daftar</ButtonLink>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">{action.notice}</p>
              <Button disabled className="w-full sm:w-auto">Daftar</Button>
            </>
          )}
        </aside>
        <div className="grid min-w-0 gap-4 md:col-span-2 md:gap-6">
          <section aria-labelledby="opportunity-about" className="space-y-2">
            <h2 id="opportunity-about" className="text-xl font-bold md:text-card-title">Tentang peluang</h2>
            <p className="leading-relaxed whitespace-pre-line wrap-anywhere">{opportunity.description}</p>
            {opportunity.category === "competition" && opportunity.theme.length > 0 && (
              <p className="text-sm text-muted-foreground">Tema: {opportunity.theme.join(", ")}</p>
            )}
            {opportunity.category === "upskilling" && (
              <p className="text-sm text-muted-foreground">Kompetensi: {opportunity.competency}</p>
            )}
          </section>
          {!!opportunity.requirements?.length && (
            <section aria-labelledby="opportunity-requirements" className="space-y-2">
              <h2 id="opportunity-requirements" className="text-xl font-bold md:text-card-title">Persyaratan</h2>
              <ul className="list-disc space-y-1 pl-5">
                {opportunity.requirements.map((requirement) => <li key={requirement}>{requirement}</li>)}
              </ul>
            </section>
          )}
          <Card className="space-y-1 bg-surface-hero">
            <section aria-labelledby="opportunity-qualification">
              <h2 id="opportunity-qualification" className="text-xl font-bold">Cek kualifikasi</h2>
              <p>Masuk diperlukan untuk mengecek kualifikasi.</p>
              <Link
                href="/#akses-mahasiswa"
                className="inline-flex min-h-12 items-center font-semibold text-secondary underline"
              >
                Info akses mahasiswa
              </Link>
            </section>
          </Card>
          <section aria-labelledby="opportunity-schedule" className="space-y-3">
            <h2 id="opportunity-schedule" className="text-xl font-bold md:text-card-title">Jadwal &amp; tahapan</h2>
            <ol className="divide-y divide-border rounded-card border border-border">
              {schedule.map(({ label, date }) => (
                <li key={`${label}-${date}`} className="flex flex-wrap justify-between gap-x-6 gap-y-1 p-4">
                  <span className="font-semibold">{label}</span>
                  <time dateTime={date} className="text-muted-foreground">{formatDate(date)}</time>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </article>
    </Container>
  );
}
