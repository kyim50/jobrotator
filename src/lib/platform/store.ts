"use client";

/**
 * The demo platform store. It keeps everything in this browser's
 * localStorage so the whole product can be tried with no backend.
 *
 * Screens only use `platform` (the PlatformApi below) and `usePlatform()`.
 * When the backend lands, each action becomes an API call with the same
 * name and arguments, and the rotation rules in rotation.ts move to the
 * server unchanged.
 */
import { useSyncExternalStore } from "react";
import { advance, buildQueue, respond } from "./rotation";
import { DEMO_PASSWORD, SAMPLE_HASH, seedState, STATE_VERSION } from "./seed";
import type {
  Account,
  Employer,
  Member,
  MemberStatus,
  Opening,
  OpeningStatus,
  PlatformState,
  Role,
  Session,
} from "./types";

const KEY = "jobrotator:platform";
const listeners = new Set<() => void>();
let cache: { raw: string | null; state: PlatformState } | null = null;

function newId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

function today() {
  return new Date().toLocaleDateString("en-CA");
}

function read(): PlatformState {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    // Storage blocked: fall back to an in-memory demo for this visit.
  }
  if (cache && cache.raw === raw) return cache.state;
  let state: PlatformState | null = null;
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as PlatformState;
      if (parsed?.version === STATE_VERSION && Array.isArray(parsed.members)) state = parsed;
    } catch {
      state = null;
    }
  }
  if (!state) {
    state = seedState();
    raw = write(state);
  }
  cache = { raw, state };
  return state;
}

function write(state: PlatformState) {
  const raw = JSON.stringify(state);
  try {
    window.localStorage.setItem(KEY, raw);
  } catch {
    // Ignore: the in-memory cache still holds the state for this visit.
  }
  return raw;
}

function commit(next: PlatformState) {
  cache = { raw: write(next), state: next };
  listeners.forEach((l) => l());
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  const onStorage = (e: StorageEvent) => e.key === KEY && onChange();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

/** Re-runs the rotation for every open opening against the current members. */
function rerun(state: PlatformState, now = new Date()): PlatformState {
  return {
    ...state,
    openings: state.openings.map((o) =>
      o.status === "open" ? advance({ ...o, queue: buildQueue(o, state.members) }, now) : o,
    ),
  };
}

function update(fn: (s: PlatformState) => PlatformState) {
  commit(fn(read()));
}

/* ---------- accounts ---------- */

async function hashPassword(email: string, password: string) {
  const data = new TextEncoder().encode(`jobrotator:${email.trim().toLowerCase()}:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function accountEmail(s: PlatformState, a: Account) {
  if (a.role === "member") return s.members.find((m) => m.id === a.memberId)?.email ?? "";
  if (a.role === "employer") return s.employers.find((e) => e.id === a.employerId)?.email ?? "";
  return a.email;
}

function findAccount(s: PlatformState, email: string) {
  const want = email.trim().toLowerCase();
  return s.accounts.find((a) => accountEmail(s, a).toLowerCase() === want) ?? null;
}

function sessionFor(a: Account): Session {
  if (a.role === "member") return { role: "member", memberId: a.memberId };
  if (a.role === "employer") return { role: "employer", employerId: a.employerId };
  return { role: "admin" };
}

/* ---------- inputs ---------- */

export type NewMember = Omit<Member, "id" | "status" | "joined" | "lastPlaced" | "placements">;
export type MemberPatch = Partial<Omit<Member, "id" | "joined" | "placements">>;
export type NewEmployer = Omit<Employer, "id" | "joined">;
export type NewOpening = Omit<Opening, "id" | "status" | "posted" | "queue" | "origin">;

/* ---------- the API every screen uses ---------- */

export const platform = {
  /** Checks an email and password and starts a session. */
  async signInWithPassword(
    email: string,
    password: string,
  ): Promise<{ ok: true; role: Role } | { ok: false; error: string }> {
    const s = read();
    const account = findAccount(s, email);
    const hash = account ? await hashPassword(email, password) : "";
    const ok =
      account !== null &&
      (account.passwordHash === SAMPLE_HASH ? password === DEMO_PASSWORD : account.passwordHash === hash);
    if (!ok) return { ok: false, error: "That email and password do not match. Check them and try again." };
    update((x) => ({ ...x, session: sessionFor(account) }));
    return { ok: true, role: account.role };
  },

  emailTaken(email: string) {
    return findAccount(read(), email) !== null;
  },

  signIn(session: Session) {
    update((s) => ({ ...s, session }));
  },

  signOut() {
    update((s) => ({ ...s, session: null }));
  },

  /** Expires unanswered offers and frees members whose placement has ended. */
  tick() {
    const s = read();
    const t = today();
    let changed = false;
    const members = s.members.map((m) => {
      const last = m.placements.at(-1);
      if (m.status === "placed" && last?.end && last.end < t) {
        changed = true;
        return { ...m, status: "available" as const };
      }
      return m;
    });
    const next = rerun({ ...s, members });
    if (changed || JSON.stringify(next.openings) !== JSON.stringify(s.openings)) commit(next);
  },

  async joinAsMember(input: NewMember, password: string): Promise<Member> {
    const passwordHash = await hashPassword(input.email, password);
    const member: Member = {
      ...input,
      id: newId("m"),
      status: "available",
      joined: new Date().toISOString(),
      lastPlaced: null,
      placements: [],
    };
    update((s) =>
      rerun({
        ...s,
        members: [...s.members, member],
        accounts: [...s.accounts, { role: "member", memberId: member.id, passwordHash }],
        session: { role: "member", memberId: member.id },
      }),
    );
    return member;
  },

  updateMember(id: string, patch: MemberPatch) {
    update((s) => rerun({ ...s, members: s.members.map((m) => (m.id === id ? { ...m, ...patch } : m)) }));
  },

  /** Admin: mark a member's degree or certificate as checked (or not). */
  verifyCredential(memberId: string, credentialId: string, verified: boolean) {
    update((s) => ({
      ...s,
      members: s.members.map((m) =>
        m.id === memberId
          ? { ...m, credentials: m.credentials.map((c) => (c.id === credentialId ? { ...c, verified } : c)) }
          : m,
      ),
    }));
  },

  setMemberStatus(id: string, status: MemberStatus) {
    platform.updateMember(id, { status });
  },

  /** A member says yes or no to an offer. Saying yes withdraws their other offers. */
  respondToOffer(openingId: string, memberId: string, accept: boolean) {
    update((s) => {
      const now = new Date();
      let openings = s.openings.map((o) => (o.id === openingId ? respond(o, memberId, accept, now) : o));
      let members = s.members;
      if (accept) {
        const o = openings.find((x) => x.id === openingId)!;
        const employer = s.employers.find((e) => e.id === o.employerId);
        openings = openings.map((x) =>
          x.id !== openingId && x.queue.some((e) => e.memberId === memberId && e.state === "offered")
            ? respond(x, memberId, false, now)
            : x,
        );
        members = members.map((m) =>
          m.id === memberId
            ? {
                ...m,
                status: "placed" as const,
                lastPlaced: now.toISOString(),
                placements: [
                  ...m.placements,
                  {
                    id: newId("p"),
                    openingId,
                    title: o.title,
                    employer: employer?.name ?? "Employer",
                    start: o.start,
                    end: o.end,
                    reference: false,
                  },
                ],
              }
            : m,
        );
      }
      return rerun({ ...s, openings, members }, now);
    });
  },

  async registerEmployer(input: NewEmployer, password: string): Promise<Employer> {
    const passwordHash = await hashPassword(input.email, password);
    const employer: Employer = { ...input, id: newId("e"), joined: new Date().toISOString() };
    update((s) => ({
      ...s,
      employers: [...s.employers, employer],
      accounts: [...s.accounts, { role: "employer", employerId: employer.id, passwordHash }],
      session: { role: "employer", employerId: employer.id },
    }));
    return employer;
  },

  /** Posts an opening; it goes live at once and the first offers go out. */
  postOpening(input: NewOpening): Opening {
    const draft: Opening = {
      ...input,
      id: newId("o"),
      status: "open",
      posted: new Date().toISOString(),
      origin: "posted",
      queue: [],
    };
    let created = draft;
    update((s) => {
      created = advance({ ...draft, queue: buildQueue(draft, s.members) }, new Date());
      return { ...s, openings: [created, ...s.openings] };
    });
    return created;
  },

  setOpeningStatus(id: string, status: OpeningStatus) {
    update((s) =>
      rerun({
        ...s,
        openings: s.openings.map((o) => {
          if (o.id !== id) return o;
          // Pausing or closing withdraws open offers so nobody is left hanging.
          const queue =
            status === "open"
              ? o.queue
              : o.queue.map((e) => (e.state === "offered" ? { ...e, state: "waiting" as const, offeredAt: null, respondBy: null } : e));
          return { ...o, status, queue };
        }),
      }),
    );
  },

  /** Employer: offer to buy out a member's contract and hire them permanently. */
  offerBuyout(input: { memberId: string; employerId: string; openingId: string | null; role: string; amount: number; message: string }) {
    update((s) => ({
      ...s,
      buyouts: [
        {
          ...input,
          id: newId("b"),
          status: "offered" as const,
          createdAt: new Date().toISOString(),
          respondedAt: null,
          paidAt: null,
        },
        ...s.buyouts,
      ],
    }));
  },

  /**
   * Member: accept or decline a buyout. Accepting means they are hired
   * permanently: they leave every line and any open offers pass on.
   */
  respondToBuyout(id: string, accept: boolean) {
    update((s) => {
      const now = new Date();
      const buyout = s.buyouts.find((b) => b.id === id);
      if (!buyout || buyout.status !== "offered") return s;
      const buyouts = s.buyouts.map((b) =>
        b.id === id ? { ...b, status: accept ? ("accepted" as const) : ("declined" as const), respondedAt: now.toISOString() } : b,
      );
      if (!accept) return { ...s, buyouts };
      const employer = s.employers.find((e) => e.id === buyout.employerId);
      const members = s.members.map((m) => {
        if (m.id !== buyout.memberId) return m;
        const placements = [...m.placements];
        const last = placements.at(-1);
        if (last && last.employer === employer?.name) placements[placements.length - 1] = { ...last, hired: true };
        else
          placements.push({
            id: newId("p"),
            openingId: buyout.openingId ?? "permanent",
            title: buyout.role,
            employer: employer?.name ?? "Employer",
            start: now.toISOString().slice(0, 10),
            end: null,
            reference: false,
            hired: true,
          });
        return { ...m, status: "hired" as const, placements };
      });
      // Their outstanding offers go to the next person in line.
      const openings = s.openings.map((o) =>
        o.queue.some((e) => e.memberId === buyout.memberId && e.state === "offered")
          ? respond(o, buyout.memberId, false, now)
          : o,
      );
      return rerun({ ...s, buyouts, members, openings }, now);
    });
  },

  /** Admin: the buyout has been paid out to the member as startup money. */
  markBuyoutPaid(id: string) {
    update((s) => ({
      ...s,
      buyouts: s.buyouts.map((b) =>
        b.id === id && b.status === "accepted" ? { ...b, status: "paid" as const, paidAt: new Date().toISOString() } : b,
      ),
    }));
  },

  resetDemo() {
    commit(seedState());
  },
};

export type PlatformApi = typeof platform;

/** The platform state, or null during the server render and first paint. */
export function usePlatform(): PlatformState | null {
  return useSyncExternalStore(subscribe, read, () => null);
}

/* ---------- small selectors ---------- */

export function currentMember(s: PlatformState) {
  const session = s.session;
  return session?.role === "member" ? (s.members.find((m) => m.id === session.memberId) ?? null) : null;
}

export function currentEmployer(s: PlatformState) {
  const session = s.session;
  return session?.role === "employer" ? (s.employers.find((e) => e.id === session.employerId) ?? null) : null;
}

export function employerName(s: PlatformState, id: string) {
  return s.employers.find((e) => e.id === id)?.name ?? "Employer";
}
