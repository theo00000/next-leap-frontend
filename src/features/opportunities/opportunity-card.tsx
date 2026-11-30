import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { Opportunity } from "./model";
import {
  OpportunityDeadline,
  OpportunityPoster,
  OpportunityPricing,
  opportunityMetadata,
} from "./opportunity-summary";
import { getDisplayPrice, getRegistrationState, isPublicOpportunity } from "./presentation";
import "./opportunity-card.css";

type OpportunityCardProps = {
  opportunity: Opportunity;
  now: number;
  mode?: "public" | "preview";
  previewMetadata?: string;
  recommendation?: string;
  bookmark?: ReactNode;
};

const cardPosterSizes =
  "(min-width: 80rem) 22rem, (min-width: 64rem) 30vw, (min-width: 48rem) 45vw, calc(100vw - 4rem)";

export function OpportunityCard({
  opportunity,
  now,
  mode = "public",
  previewMetadata,
  recommendation,
  bookmark,
}: OpportunityCardProps) {
  if (mode === "public" && !isPublicOpportunity(opportunity, now)) return null;

  const registration = mode === "preview" && !Number.isFinite(Date.parse(opportunity.registrationDeadline))
    ? undefined
    : getRegistrationState(opportunity, now);
  const price = getDisplayPrice(opportunity, now);

  return (
    <article className="opportunity-card h-full min-w-0">
      <Card className={`opportunity-card-content flex h-full min-w-0 flex-col${mode === "public" ? " focus-within:border-focus-ring hover:border-control-border/65 motion-safe:transition-colors" : ""}`}>
        <div className="mb-3">
          <OpportunityPoster opportunity={opportunity} registration={registration} sizes={cardPosterSizes} />
        </div>
        <p className="mb-1 text-sm leading-snug font-medium text-muted-foreground wrap-anywhere">{opportunity.organizer}</p>
        <h3 className="mb-1 line-clamp-2 text-xl leading-tight font-bold wrap-anywhere">{opportunity.title}</h3>
        <p className="mb-2 text-xs leading-relaxed text-muted-foreground wrap-anywhere">
          {mode === "preview" && previewMetadata ? previewMetadata : opportunityMetadata(opportunity)}
        </p>
        <div className="mb-2">
          {registration
            ? <OpportunityDeadline deadline={opportunity.registrationDeadline} />
            : <p className="text-sm text-muted-foreground">Tenggat belum diisi</p>}
        </div>
        <div className="min-w-0 space-y-2 wrap-anywhere">
          {opportunity.isDemo && <p className="text-xs font-semibold text-muted-foreground">Peluang contoh</p>}
          {mode === "public" && recommendation && (
            <p className="rounded-control border-s-2 border-primary bg-match-surface px-3 py-2 text-sm leading-snug text-foreground">
              {recommendation}
            </p>
          )}
        </div>
        <div className="opportunity-card-footer mt-auto pt-3">
          <div className="flex min-w-0 flex-wrap items-end justify-between gap-x-3 gap-y-2 border-t border-border pt-3">
            <div className="min-w-0 flex-[1_1_8rem] self-start wrap-anywhere">
              <OpportunityPricing price={price} funding={opportunity.category === "scholarship" ? opportunity.funding : undefined} />
              {mode === "preview" && opportunity.category !== "scholarship" && !price && (
                <p className="text-sm text-muted-foreground">Biaya belum diisi atau belum valid</p>
              )}
            </div>
            {mode === "public" && (
              <div className="ms-auto flex max-w-full flex-wrap items-center justify-end gap-2">
                {bookmark}
                <ButtonLink
                  className="opportunity-card-action rounded-primary! px-3! text-sm!"
                  variant="secondary"
                  href={`/opportunities/${encodeURIComponent(opportunity.id)}`}
                  aria-label={`Lihat detail ${opportunity.title}`}
                >
                  Lihat detail
                </ButtonLink>
              </div>
            )}
          </div>
        </div>
      </Card>
    </article>
  );
}
