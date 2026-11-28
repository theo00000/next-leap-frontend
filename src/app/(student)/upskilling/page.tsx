import type { Metadata } from "next";
import { CategoryListing } from "@/features/opportunities/category-listing";

export const metadata: Metadata = { title: "Upskilling | Next Leap" };

export default function UpskillingPage() {
  return <CategoryListing category="upskilling" />;
}
