import type { Metadata } from "next";
import { CategoryListing } from "@/features/opportunities/category-listing";

export const metadata: Metadata = { title: "Competition | Next Leap" };

export default function CompetitionPage() {
  return <CategoryListing category="competition" />;
}
