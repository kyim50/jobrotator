import type { MembershipId } from "./types";

/**
 * Member subscriptions, priced by stage of life rather than by perks.
 * Every plan gets the same place in the rotation: paying more never moves
 * anyone up the line. Prices are sample values for the demo.
 */
export const MEMBERSHIPS: {
  id: MembershipId;
  name: string;
  price: number;
  who: string;
}[] = [
  { id: "student", name: "Student", price: 5, who: "Students and graduates in their first two years" },
  { id: "standard", name: "Standard", price: 10, who: "Anyone looking for work or extra shifts" },
  { id: "senior", name: "Senior", price: 5, who: "Members aged 60 and over" },
  { id: "volunteer", name: "Volunteer", price: 0, who: "Volunteer and community roles only" },
];

export const MEMBERSHIP_FEATURES = [
  "Your place in line for every opening that fits",
  "Offers matched on your primary, second and third skill",
  "A record of every placement and reference",
  "Pause or change your plan at any time",
];

export const MEMBERSHIP_CURRENCY = "CAD";

export function getMembership(id: MembershipId) {
  return MEMBERSHIPS.find((m) => m.id === id) ?? MEMBERSHIPS[1];
}
