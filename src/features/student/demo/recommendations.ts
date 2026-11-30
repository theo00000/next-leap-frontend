import { CATEGORY_LABELS, type Opportunity, type PublicOpportunity } from "@/features/opportunities/model";
import { getRegistrationState, isPublicOpportunity } from "@/features/opportunities/presentation";
import { hasRequiredAcademicFields, type StudentProfile } from "./model";

const interestTopics = new Map<string, readonly string[]>([
  ["ui ux design", ["ui ux", "product design"]],
  ["ai machine learning", ["ai", "machine learning"]],
  ["business case", ["business case"]],
  ["software engineering", ["software engineering", "software development"]],
  ["product management", ["product management"]],
  ["riset ilmiah lkti", ["riset", "lkti", "essay ilmiah"]],
  ["debat model un", ["debat", "model un"]],
]);

function normalizeTopic(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function getOpportunityTopics(opportunity: PublicOpportunity): string[] {
  switch (opportunity.category) {
    case "competition":
      return [opportunity.subcategory, ...opportunity.theme];
    case "scholarship":
      return [opportunity.scholarshipType];
    case "upskilling":
      return [opportunity.competency];
  }
}

type Recommendation = {
  opportunity: PublicOpportunity;
  reason?: string;
};

// A deterministic comparison of explicit demo metadata. No qualification inference is made here.
export function recommendOpportunities(
  opportunities: readonly Opportunity[],
  profile: StudentProfile,
  now: number,
): Recommendation[] {
  const canPersonalize = hasRequiredAcademicFields(profile);
  const openOpportunities = opportunities.filter((opportunity): opportunity is PublicOpportunity => {
    if (!opportunity.isDemo || !isPublicOpportunity(opportunity, now)) return false;
    const { status } = getRegistrationState(opportunity, now);
    return status === "open" || status === "urgent";
  });

  const ranked = openOpportunities.map((opportunity) => {
    if (!canPersonalize) return { opportunity, score: 0 };

    const topics = getOpportunityTopics(opportunity).map((topic) => ` ${normalizeTopic(topic)} `);
    const matchedInterests = profile.interests.filter((interest) => {
      const normalized = normalizeTopic(interest);
      if (!normalized) return false;
      const aliases = interestTopics.get(normalized) ?? [normalized];
      return aliases.some((alias) => topics.some((topic) => topic.includes(` ${alias} `)));
    });
    const preferredCategory = profile.preferredCategories.includes(opportunity.category);
    const reasons: string[] = [];

    if (matchedInterests.length) reasons.push(`Topik sesuai minatmu: ${matchedInterests.join(", ")}.`);
    if (preferredCategory) reasons.push(`Kategori pilihanmu: ${CATEGORY_LABELS[opportunity.category]}.`);

    return {
      opportunity,
      score: matchedInterests.length * 2 + Number(preferredCategory),
      reason: reasons.length ? reasons.join(" ") : undefined,
    };
  });

  return ranked
    .sort((first, second) =>
      second.score - first.score ||
      Date.parse(first.opportunity.registrationDeadline) - Date.parse(second.opportunity.registrationDeadline) ||
      first.opportunity.id.localeCompare(second.opportunity.id, "id-ID"),
    )
    .map(({ opportunity, reason }) => ({ opportunity, reason }));
}
