import { Container } from "@/components/ui/container";
import { DEMO_NOW, getPublicOpportunities } from "./data";
import {
  ListingFilters,
  type ListingAttribute,
  type ListingCard,
} from "./listing-filters";
import type { Opportunity, OpportunityCategory } from "./model";
import { OpportunityCard } from "./opportunity-card";
import { formatDate, getRegistrationState } from "./presentation";

const categoryContent = {
  competition: {
    title: "Competition",
    description: "Temukan lomba yang sesuai dengan bidang dan minatmu.",
    filters: ["subcategory", "theme"],
  },
  scholarship: {
    title: "Scholarship",
    description: "Jelajahi pilihan beasiswa untuk mendukung perjalanan studimu.",
    filters: ["scholarshipType"],
  },
  upskilling: {
    title: "Upskilling",
    description: "Temukan webinar dan bootcamp untuk mengembangkan keterampilanmu.",
    filters: ["programFormat", "deliveryFormat", "competency", "eventDate"],
  },
} as const satisfies Record<
  OpportunityCategory,
  { title: string; description: string; filters: readonly ListingAttribute[] }
>;

const filterLabels: Record<ListingAttribute, string> = {
  subcategory: "Subkategori",
  theme: "Tema",
  scholarshipType: "Tipe beasiswa",
  programFormat: "Jenis program",
  deliveryFormat: "Format pelaksanaan",
  competency: "Bidang kompetensi",
  eventDate: "Tanggal pelaksanaan",
};

function getListingAttributes(opportunity: Opportunity): ListingCard["attributes"] {
  switch (opportunity.category) {
    case "competition":
      return { subcategory: [opportunity.subcategory], theme: opportunity.theme };
    case "scholarship":
      return { scholarshipType: [opportunity.scholarshipType] };
    case "upskilling":
      return {
        programFormat: [opportunity.programFormat],
        deliveryFormat: [opportunity.deliveryFormat],
        competency: [opportunity.competency],
        eventDate: [opportunity.eventDate],
      };
  }
}

export function CategoryListing({ category }: { category: OpportunityCategory }) {
  const content = categoryContent[category];
  const cards = getPublicOpportunities(DEMO_NOW)
    .filter((opportunity) => opportunity.category === category)
    .sort(
      (first, second) =>
        Date.parse(first.registrationDeadline) -
        Date.parse(second.registrationDeadline),
    )
    .map((opportunity) => ({
      id: opportunity.id,
      status: getRegistrationState(opportunity, DEMO_NOW).status,
      attributes: getListingAttributes(opportunity),
      card: <OpportunityCard opportunity={opportunity} now={DEMO_NOW} />,
    }));

  const filters = content.filters.map((attribute) => {
    const values = [...new Set(cards.flatMap((card) => card.attributes[attribute] ?? []))];
    const isDate = attribute === "eventDate";
    values.sort((first, second) => first.localeCompare(second, "id-ID"));

    return {
      attribute,
      label: filterLabels[attribute],
      options: values.map((value) => ({
        value,
        label: isDate ? formatDate(value) : value,
      })),
    };
  });

  return (
    <section aria-labelledby="category-title" className="pb-10 md:pb-14">
      <div className="border-b border-border bg-surface-hero">
        <Container className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 py-5 md:py-6">
          <div className="min-w-0">
            <h1 id="category-title" className="text-section-mobile leading-tight font-bold tracking-tight md:text-section">
              {content.title}
            </h1>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {content.description}
            </p>
          </div>
          <p className="text-xs leading-relaxed font-semibold text-muted-foreground sm:text-sm">
            Data demo. Peluang yang ditampilkan bersifat fiktif.
          </p>
        </Container>
      </div>
      <ListingFilters cards={cards} filters={filters} />
    </section>
  );
}
