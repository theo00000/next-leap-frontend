import type { Metadata } from "next";
import { CategoryListing } from "@/features/opportunities/category-listing";

export const metadata: Metadata = { title: "Scholarship | Next Leap" };

export default function ScholarshipPage() {
  return <CategoryListing category="scholarship" />;
}
