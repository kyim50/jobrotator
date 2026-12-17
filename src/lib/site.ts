export const SITE_URL = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

/**
 * Public contact details shown in the footer and on the legal pages.
 * Fill these in with Job Rotator's real details; anything left empty is
 * simply not shown.
 */
export const CONTACT = {
  email: "",
  phone: "",
  /** City and province, for example "Toronto, Ontario". */
  city: "",
  social: {
    instagram: "",
    linkedin: "",
    facebook: "",
  },
};

/** The date the Privacy Policy and Terms were last updated. */
export const LEGAL_UPDATED = "2026-12-17";
