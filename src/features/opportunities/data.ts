import { DEMO_NOW, opportunityFixtures } from "./fixtures";
import type { PublicOpportunity } from "./model";
import { isPublicOpportunity } from "./presentation";

export { DEMO_NOW } from "./fixtures";

export function getPublicOpportunities(now = DEMO_NOW): PublicOpportunity[] {
  return opportunityFixtures.filter(
    (opportunity): opportunity is PublicOpportunity => isPublicOpportunity(opportunity, now),
  );
}

export function getPublicOpportunity(id: string, now = DEMO_NOW): PublicOpportunity | undefined {
  return getPublicOpportunities(now).find((opportunity) => opportunity.id === id);
}
