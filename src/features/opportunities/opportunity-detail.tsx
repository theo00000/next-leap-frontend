import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { StudentBookmarkButton } from "@/features/student/student-bookmark-button";
import { StudentQualification } from "@/features/student/student-qualification";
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
    <Container className="py-4 md:py-7">
      <nav aria-label="Jejak navigasi" className="hidden md:block">
        <ol className="flex flex-wrap items-baseline gap-x-2.5 text-sm md:gap-x-3">
          <li><Link href="/" className="inline-flex min-h-10 items-center rounded-control text-secondary underline-offset-4 hover:underline focus-visible:underline">Jelajahi</Link></li>
          <li className="flex items-center gap-2.5 md:gap-3">
            <span aria-hidden="true">/</span>
            <Link href={categoryHref} className="inline-flex min-h-10 items-center rounded-control text-secondary underline-offset-4 hover:underline focus-visible:underline">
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
        className="mb-3 inline-flex min-h-10 items-center gap-2 rounded-control text-sm font-semibold text-secondary underline underline-offset-4 md:mb-4"
      >
        <span aria-hidden="true">←</span> Kembali ke {categoryPageLabel}
      </Link>

      <article className="grid grid-cols-1 gap-5 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:items-start md:gap-6 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] lg:gap-8">
        <div className="w-full max-w-[13rem] justify-self-center sm:max-w-[16rem] lg:max-w-80">
          <OpportunityPoster
            opportunity={opportunity}
            registration={registration}
            sizes="(min-width: 64rem) 20rem, (min-width: 40rem) 16rem, (min-width: 15rem) 13rem, calc(100vw - 2rem)"
          />
        </div>
        <div className="contents md:block md:min-w-0 md:rounded-card md:border md:border-border md:bg-surface">
          <header className="min-w-0 md:p-5 lg:p-6">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              {opportunity.isDemo && <Badge>Peluang contoh</Badge>}
              <p className="text-sm font-semibold text-muted-foreground wrap-anywhere">{opportunityMetadata(opportunity)}</p>
            </div>
            <h1 className="mt-2 text-section-mobile leading-tight font-bold tracking-tight wrap-anywhere md:text-section">
              {opportunity.title}
            </h1>
            <p className="mt-1.5 leading-relaxed text-muted-foreground wrap-anywhere">{opportunity.organizer}</p>
            <div className="mt-4 grid gap-3 rounded-primary border border-border bg-surface-hero px-4 py-3 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 lg:gap-4">
              <div className="min-w-0 [&_time]:mt-0.5 [&_time]:block">
                <OpportunityDeadline deadline={opportunity.registrationDeadline} />
              </div>
              {(price || (opportunity.category === "scholarship" && opportunity.funding)) && (
                <div className="min-w-0 wrap-anywhere">
                  <OpportunityPricing price={price} funding={opportunity.category === "scholarship" ? opportunity.funding : undefined} />
                </div>
              )}
            </div>
          </header>
          <aside
            aria-label="Pendaftaran"
            className="sticky inset-x-0 bottom-0 z-10 order-last -mx-4 space-y-2 self-start border-t border-border bg-surface/80 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-sm md:static md:order-none md:mx-0 md:rounded-b-card md:bg-surface-hero/70 md:px-5 md:py-4 md:backdrop-blur-none lg:px-6"
          >
            {!action.href && <p className="text-sm leading-relaxed text-muted-foreground">{action.notice}</p>}
            <div className="flex items-center gap-2">
              {action.href ? (
                <ButtonLink href={action.href} className="flex-1 md:flex-none">Daftar</ButtonLink>
              ) : (
                <Button disabled className="flex-1 md:flex-none">Daftar</Button>
              )}
              <StudentBookmarkButton id={opportunity.id} title={opportunity.title} />
            </div>
          </aside>
        </div>
        <div className="grid min-w-0 gap-6 border-t border-border pt-5 md:col-span-2 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] md:pt-6 lg:gap-10">
          <div className="min-w-0 space-y-5 md:space-y-6">
            <section aria-labelledby="opportunity-about" className="space-y-2">
              <h2 id="opportunity-about" className="text-xl font-bold md:text-card-title">Tentang peluang</h2>
              <p className="max-w-prose leading-relaxed whitespace-pre-line wrap-anywhere">{opportunity.description}</p>
              {opportunity.category === "competition" && opportunity.theme.length > 0 && (
                <p className="text-sm leading-relaxed text-muted-foreground">Tema: {opportunity.theme.join(", ")}</p>
              )}
              {opportunity.category === "upskilling" && (
                <p className="text-sm leading-relaxed text-muted-foreground">Kompetensi: {opportunity.competency}</p>
              )}
            </section>
            {!!opportunity.requirements?.length && (
              <section aria-labelledby="opportunity-requirements" className="space-y-2">
                <h2 id="opportunity-requirements" className="text-xl font-bold md:text-card-title">Persyaratan</h2>
                <ul className="list-disc space-y-1.5 pl-5 leading-relaxed marker:text-secondary">
                  {opportunity.requirements.map((requirement) => <li key={requirement}>{requirement}</li>)}
                </ul>
              </section>
            )}
          </div>
          <div className="min-w-0 space-y-5 md:space-y-6">
            <StudentQualification opportunity={opportunity} />
            <section aria-labelledby="opportunity-schedule" className="space-y-2">
              <h2 id="opportunity-schedule" className="text-xl font-bold md:text-card-title">Jadwal &amp; tahapan</h2>
              <ol className="divide-y divide-border rounded-card border border-border">
                {schedule.map(({ label, date }) => (
                  <li key={`${label}-${date}`} className="flex flex-wrap justify-between gap-x-4 gap-y-1 px-4 py-3 text-sm">
                    <span className="font-semibold">{label}</span>
                    <time dateTime={date} className="text-muted-foreground">{formatDate(date)}</time>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </div>
      </article>
    </Container>
  );
}
