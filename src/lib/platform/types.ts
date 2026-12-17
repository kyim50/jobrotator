/**
 * The Job Rotator platform model: members (candidates), employers, openings
 * and the rotation queue behind each opening.
 *
 * These are the shapes the backend will store. The front end talks to them
 * through `PlatformApi` (store.ts), so swapping the demo store for real API
 * calls does not touch any screen.
 */
import type { Category, Location, PayPeriod } from "@/data/jobs";

export type Role = "member" | "employer" | "admin";

export type Skill = {
  field: Category;
  /** What they actually do, in their words: "Line cook", "Payroll". */
  title: string;
  years: number;
};

/** The kinds of work someone is open to. */
export const WORK_KINDS = ["cover", "temporary", "contract", "permanent"] as const;
export type WorkKind = (typeof WORK_KINDS)[number];

export const WORK_KIND_LABELS: Record<WorkKind, { label: string; hint: string }> = {
  cover: { label: "Cover", hint: "A day to a few weeks, while someone is away" },
  temporary: { label: "Temporary", hint: "One to six months" },
  contract: { label: "Contract", hint: "A fixed term, often six months or more" },
  permanent: { label: "Permanent", hint: "An ongoing role" },
};

/**
 * Optional, private groups a member can choose to share. Used only to show
 * relevant programmes; never shown to employers and never used to rank.
 */
export const GROUPS = ["student", "senior", "volunteer", "fair-chance"] as const;
export type Group = (typeof GROUPS)[number];

export const GROUP_LABELS: Record<Group, string> = {
  student: "Student or new graduate",
  senior: "Senior or retiree",
  volunteer: "Interested in volunteering",
  "fair-chance": "Looking for a fair chance after a past record",
};

/** Degrees, diplomas, certificates and licences. */
export const CREDENTIAL_KINDS = ["degree", "diploma", "certificate", "licence"] as const;
export type CredentialKind = (typeof CREDENTIAL_KINDS)[number];

export const CREDENTIAL_KIND_LABELS: Record<CredentialKind, string> = {
  degree: "Degree",
  diploma: "Diploma",
  certificate: "Certificate",
  licence: "Licence",
};

export type Credential = {
  id: string;
  kind: CredentialKind;
  /** "Food Handler Certificate", "Bachelor of Commerce". */
  name: string;
  /** School, college or the body that issued it. */
  issuer: string;
  year: string;
  /** YYYY-MM-DD, for certificates that must be renewed. */
  expires: string | null;
  /** Checked by the Job Rotator team. */
  verified: boolean;
  /** The uploaded proof (a PDF or photo). The demo keeps its details only. */
  proof: { name: string; size: number; type: string; uploadedAt: string } | null;
};

/**
 * Certificates employers most often require, so members and employers pick
 * the same names and the rotation can match them.
 */
export const COMMON_CERTIFICATES = [
  "Food Handler Certificate",
  "Smart Serve",
  "Working at Heights",
  "WHMIS",
  "Standard First Aid and CPR",
  "Forklift Operator",
  "PSW Certificate",
  "Registered Practical Nurse licence",
  "G Driver's Licence",
  "Security Guard Licence",
  "Police Check",
] as const;

export type Placement = {
  id: string;
  openingId: string;
  title: string;
  employer: string;
  start: string;
  end: string | null;
  reference: boolean;
  /** The employer bought out the contract and hired them permanently. */
  hired?: boolean;
};

export type MemberStatus = "available" | "placed" | "paused" | "hired";

export type Member = {
  id: string;
  name: string;
  email: string;
  phone: string;
  location: Location;
  /** Willing to work outside their own city. */
  anyLocation: boolean;
  headline: string;
  about: string;
  /** Primary, second and third skill, in that order. The third is optional. */
  skills: Skill[];
  credentials: Credential[];
  kinds: WorkKind[];
  hours: "full" | "part" | "either";
  availableFrom: string;
  groups: Group[];
  /** Optional: a social worker, school placement office, friend or organisation. */
  referredBy: string;
  plan: MembershipId;
  status: MemberStatus;
  joined: string;
  /** Last time they started a placement. Longest wait goes first in a tie. */
  lastPlaced: string | null;
  placements: Placement[];
};

export type Employer = {
  id: string;
  name: string;
  contact: string;
  email: string;
  location: Location;
  joined: string;
};

export const COVER_REASONS = [
  "Sick day",
  "Vacation",
  "Family care",
  "Parental leave",
  "Sabbatical",
  "Bereavement",
  "Other",
] as const;
export type CoverReason = (typeof COVER_REASONS)[number];

export type OpeningStatus = "open" | "filled" | "paused" | "closed";

export type QueueState = "waiting" | "offered" | "accepted" | "declined" | "expired";

export type QueueEntry = {
  memberId: string;
  /** 0 = matched on their primary skill, 1 = second, 2 = third. */
  tier: 0 | 1 | 2;
  sameCity: boolean;
  state: QueueState;
  offeredAt: string | null;
  respondBy: string | null;
  respondedAt: string | null;
};

export type Opening = {
  id: string;
  employerId: string;
  title: string;
  field: Category;
  kind: WorkKind;
  /** Only for cover: why the regular person is stepping away. */
  coverReason: CoverReason | null;
  location: Location;
  workplace: "On-site" | "Hybrid" | "Remote";
  hours: "full" | "part";
  start: string;
  end: string | null;
  pay: { amount: number; period: PayPeriod } | null;
  summary: string;
  requirements: string[];
  /** Certificates or licences someone must hold to join the line. */
  requiredCredentials: string[];
  spots: number;
  status: OpeningStatus;
  posted: string;
  /** "posted" openings were added through the site and also show on the job board. */
  origin: "seed" | "posted";
  queue: QueueEntry[];
};

/**
 * Members are contracted to Job Rotator while they rotate. An employer who
 * wants to keep someone buys out that contract, and the buyout is paid to
 * the member as startup money for the new job.
 */
export type BuyoutStatus = "offered" | "accepted" | "declined" | "paid";

export type Buyout = {
  id: string;
  memberId: string;
  employerId: string;
  /** The opening they worked, if any. */
  openingId: string | null;
  role: string;
  amount: number;
  message: string;
  status: BuyoutStatus;
  createdAt: string;
  respondedAt: string | null;
  paidAt: string | null;
};

export type MembershipId = "student" | "standard" | "senior" | "volunteer";

export type Session =
  | { role: "member"; memberId: string }
  | { role: "employer"; employerId: string }
  | { role: "admin" }
  | null;

/**
 * A sign-in. Members and employers sign in with the email on their profile;
 * the admin has its own. Passwords are stored as SHA-256 hashes, never as
 * typed. (In the demo, sample accounts share the password "demo1234".)
 */
export type Account =
  | { role: "member"; memberId: string; passwordHash: string }
  | { role: "employer"; employerId: string; passwordHash: string }
  | { role: "admin"; email: string; passwordHash: string };

export type PlatformState = {
  version: number;
  accounts: Account[];
  members: Member[];
  employers: Employer[];
  openings: Opening[];
  buyouts: Buyout[];
  session: Session;
};
