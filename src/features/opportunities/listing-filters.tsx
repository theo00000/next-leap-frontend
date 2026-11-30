"use client";

import { useState, type ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { Select } from "@/components/ui/select";
import type { getRegistrationState } from "./presentation";

export type ListingAttribute =
  | "subcategory"
  | "theme"
  | "scholarshipType"
  | "programFormat"
  | "deliveryFormat"
  | "competency"
  | "eventDate";

export type ListingCard = {
  id: string;
  status: ReturnType<typeof getRegistrationState>["status"];
  attributes: Partial<Record<ListingAttribute, readonly string[]>>;
  card: ReactNode;
};

type ListingFilter = {
  attribute: ListingAttribute;
  label: string;
  options: { label: string; value: string }[];
};

const deadlineOptions = {
  active: "Belum ditutup",
  urgent: "Tenggat dekat",
  closed: "Sudah tutup",
  all: "Semua status",
};

type DeadlineFilter = keyof typeof deadlineOptions;

const filterControlClassName =
  "scroll-mx-4 text-sm data-[active=true]:bg-match-surface data-[active=true]:inset-ring-2 data-[active=true]:inset-ring-primary";

const filterFieldClassName = "w-40 shrink-0 md:w-auto md:min-w-0 md:max-w-56 md:flex-1";

function matchesDeadline(status: ListingCard["status"], filter: DeadlineFilter) {
  if (filter === "all") return true;
  if (filter === "active") return status !== "closed";
  return status === filter;
}

export function ListingFilters({
  cards,
  filters,
}: {
  cards: ListingCard[];
  filters: ListingFilter[];
}) {
  const [selected, setSelected] = useState<Partial<Record<ListingAttribute, string>>>({});
  const [deadline, setDeadline] = useState<DeadlineFilter>("active");

  const filteredCards = cards.filter((card) => {
    if (!matchesDeadline(card.status, deadline)) return false;

    return filters.every(({ attribute }) => {
      const value = selected[attribute];
      return !value || card.attributes[attribute]?.includes(value);
    });
  });

  function resetFilters() {
    setSelected({});
    setDeadline("active");
  }

  return (
    <>
      <section
        aria-label="Filter peluang"
        className="sticky top-0 z-10 border-b border-border bg-surface shadow-floating md:static md:shadow-none"
      >
        <div className="overflow-x-auto overscroll-x-contain md:overflow-visible">
          <Container className="flex items-end gap-3 py-3">
            {filters.map(({ attribute, label, options }) => (
              <div key={attribute} className={filterFieldClassName}>
                <Select
                  label={label}
                  value={selected[attribute] ?? ""}
                  onChange={(event) => {
                    const value = event.currentTarget.value;
                    setSelected((previous) => ({ ...previous, [attribute]: value }));
                  }}
                  data-active={Boolean(selected[attribute])}
                  className={filterControlClassName}
                >
                  <option value="">Semua</option>
                  {options.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </div>
            ))}
            <div className={filterFieldClassName}>
              <Select
                label="Status tenggat"
                value={deadline}
                onChange={(event) => setDeadline(event.currentTarget.value as DeadlineFilter)}
                data-active={deadline !== "active"}
                className={filterControlClassName}
              >
                {Object.entries(deadlineOptions).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </div>
          </Container>
        </div>
      </section>
      <Container className="pt-3 md:pt-4 max-md:[&_:is(a,button)]:scroll-mt-28">
        <h2 className="sr-only">Daftar peluang</h2>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <p role="status" aria-atomic="true" className="text-sm font-semibold text-muted-foreground">
            {filteredCards.length} peluang
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex min-h-10 items-center rounded-control px-2 text-sm font-semibold text-secondary underline-offset-4 hover:bg-surface-hero hover:underline focus-visible:underline"
          >
            Atur ulang filter
          </button>
        </div>
        {filteredCards.length ? (
          <ul
            role="list"
            aria-label="Daftar peluang"
            className="opportunity-card-grid grid min-w-0 gap-5 md:grid-cols-2 md:gap-6 lg:grid-cols-3"
          >
            {filteredCards.map(({ id, card }) => (
              <li key={id} className="min-w-0">
                {card}
              </li>
            ))}
          </ul>
        ) : (
          <Card className="space-y-2 py-8 text-center">
            <h2 className="text-xl font-bold">Tidak ada peluang yang cocok</h2>
            <p className="text-muted-foreground">Ubah pilihanmu atau atur ulang filter.</p>
          </Card>
        )}
      </Container>
    </>
  );
}
