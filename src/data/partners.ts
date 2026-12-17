/**
 * Sample partners, invented to show how sponsors and advertisers appear on
 * the site. They are not real companies and every placement says so.
 */
export type PartnerMark = "wheat" | "coffee" | "hammer" | "package" | "landmark" | "orbit";

export type Partner = {
  id: string;
  name: string;
  mark: PartnerMark;
  /** Brand colour for the logo. */
  color: string;
  /** Wordmark style, so each logo looks like its own brand. */
  style: "display" | "serif" | "caps" | "lower";
  tagline: string;
  /** Programme this partner sponsors, if any. */
  programme?: "Students and new graduates" | "Seniors and retirees" | "Volunteers";
};

export const PARTNERS: Partner[] = [
  {
    id: "tidewell",
    name: "Tidewell Foods",
    mark: "wheat",
    color: "#2f7d4f",
    style: "display",
    tagline: "Fresh groceries for the first week of your new job. Show your Job Rotator profile for 10% off.",
    programme: "Volunteers",
  },
  {
    id: "bramblebrook",
    name: "Bramblebrook Coffee",
    mark: "coffee",
    color: "#7a4a2a",
    style: "serif",
    tagline: "First shift coffee on us for every new placement.",
    programme: "Seniors and retirees",
  },
  {
    id: "cedarwick",
    name: "Cedarwick Hardware",
    mark: "hammer",
    color: "#c2410c",
    style: "caps",
    tagline: "Safety boots and gear at member prices for site crews.",
  },
  {
    id: "northfold",
    name: "Northfold Supply",
    mark: "package",
    color: "#0f766e",
    style: "display",
    tagline: "Office and warehouse supplies, delivered next day across Ontario.",
  },
  {
    id: "quillan",
    name: "Quillan Credit Union",
    mark: "landmark",
    color: "#6d28d9",
    style: "display",
    tagline: "A free first bank account for students starting their first placement.",
    programme: "Students and new graduates",
  },
  {
    id: "orbitline",
    name: "orbitline mobile",
    mark: "orbit",
    color: "#db2777",
    style: "lower",
    tagline: "Stay reachable for every offer with a member phone plan.",
  },
];

export const SPONSORED_PARTNER = PARTNERS[0];

export function programmeSponsor(programme: Partner["programme"]) {
  if (!programme) return null;
  return PARTNERS.find((p) => p.programme === programme) ?? null;
}
