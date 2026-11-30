import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { CATEGORY_LABELS, type Opportunity } from "./model";
import { formatDate, type getDisplayPrice, type getRegistrationState } from "./presentation";

type RegistrationState = ReturnType<typeof getRegistrationState>;

export function OpportunityPoster({
  opportunity,
  registration,
  sizes,
}: {
  opportunity: Opportunity;
  registration: RegistrationState | undefined;
  sizes: string;
}) {
  const { category, poster } = opportunity;

  return (
    <div className={`relative flex aspect-[4/5] w-full items-center justify-center overflow-hidden rounded-primary bg-surface-hero${poster ? "" : " border border-dashed border-input-border"}`}>
      {poster ? (
        <Image src={poster.src} alt={poster.alt} fill sizes={sizes} className="object-cover" />
      ) : (
        <p className="px-4 text-center text-sm text-muted-foreground">Poster belum tersedia</p>
      )}
      <div className="absolute inset-x-3 top-3 flex flex-wrap items-start justify-between gap-2">
        <Badge variant={category}>{CATEGORY_LABELS[category]}</Badge>
        {registration?.status === "urgent" && (
          <Badge variant="deadline">
            <svg aria-hidden="true" focusable="false" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="size-3.5 shrink-0">
              <circle cx="8" cy="8" r="5.5" />
              <path d="M8 5v3l2 1.25" />
            </svg>
            {registration.deadlineLabel}
          </Badge>
        )}
        {registration?.status === "closed" && (
          <Badge variant="closed">{registration.deadlineLabel}</Badge>
        )}
      </div>
    </div>
  );
}

export function OpportunityDeadline({ deadline }: { deadline: string }) {
  return (
    <p className="text-sm text-muted-foreground">
      Tenggat pendaftaran{" "}
      <time className="font-semibold text-foreground" dateTime={deadline}>
        {formatDate(deadline)}
      </time>
    </p>
  );
}

export function OpportunityPricing({
  price,
  funding,
}: {
  price: ReturnType<typeof getDisplayPrice>;
  funding?: string;
}) {
  if (!price) {
    return funding ? (
      <div>
        <p className="text-sm text-muted-foreground">Pendanaan</p>
        <p className="font-bold">{funding}</p>
      </div>
    ) : null;
  }

  if (price.kind === "early-bird") {
    return (
      <div>
        <p className="text-sm text-muted-foreground">Harga early bird</p>
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <strong>{price.label}</strong>
          <span className="text-sm text-muted-foreground">
            <span className="sr-only">Harga reguler </span>
            <del>{price.regularLabel}</del>
          </span>
          <Badge>Hemat {price.discountPercent}%</Badge>
        </div>
      </div>
    );
  }

  return (
    <div>
      <p className="text-sm text-muted-foreground">Biaya pendaftaran</p>
      <p className="font-bold">{price.label}</p>
    </div>
  );
}

export function opportunityMetadata(opportunity: Opportunity) {
  switch (opportunity.category) {
    case "competition":
      return opportunity.subcategory;
    case "scholarship":
      return opportunity.scholarshipType;
    case "upskilling":
      return `${opportunity.programFormat} · ${opportunity.deliveryFormat}`;
  }
}
