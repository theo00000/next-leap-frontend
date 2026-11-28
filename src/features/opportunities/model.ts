export const OPPORTUNITY_CATEGORIES = [
  "competition",
  "scholarship",
  "upskilling",
] as const;

export type OpportunityCategory = (typeof OPPORTUNITY_CATEGORIES)[number];

export const CATEGORY_LABELS = {
  competition: "Lomba",
  scholarship: "Beasiswa",
  upskilling: "Upskilling",
} satisfies Record<OpportunityCategory, string>;

type PublicPublication = {
  publicationStatus: "published" | "needs-update" | "closed";
  publishedAt: string;
};

type PrivatePublication = {
  publicationStatus: "draft" | "in-review" | "hidden";
  publishedAt?: string;
};

type OpportunityDetails = {
  id: string;
  title: string;
  organizer: string;
  poster?: { src: string; alt: string };
  registrationOpensAt?: string;
  registrationDeadline: string;
  isDemo: boolean;
  description: string;
  requirements?: readonly string[];
  schedule?: readonly { label: string; date: string }[];
  registrationUrl?: string;
};

type OpportunityPrice = {
  regular: number;
  earlyBird?: { amount: number; endsAt: string; enabled?: boolean };
};

type CategoryDetails =
  | {
    category: "competition";
    subcategory: string;
    theme: readonly string[];
    price: OpportunityPrice;
  }
  | {
    category: "scholarship";
    scholarshipType: string;
    funding?: string;
  }
  | {
    category: "upskilling";
    programFormat: string;
    deliveryFormat: "Online" | "Offline" | "Hybrid";
    competency: string;
    eventDate: string;
    price: OpportunityPrice;
  };

// Frontend presentation model. Backend contracts are defined separately.
export type Opportunity = OpportunityDetails & CategoryDetails & (PublicPublication | PrivatePublication);

export type PublicOpportunity = OpportunityDetails & CategoryDetails & PublicPublication;
