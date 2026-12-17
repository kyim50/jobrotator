/**
 * The rotation: who is offered an opening, in what order, and what happens
 * when someone says no.
 *
 * Pure functions with no storage or clock of their own, so the backend can
 * run exactly the same rules on the server.
 *
 * The order is fixed by rules, never by hand:
 *   1. Skill match: primary skill first, then second, then third.
 *   2. People in the same city before people who would travel.
 *   3. Whoever has waited longest since their last placement.
 *   4. Whoever joined first.
 * The membership plan never changes anyone's place.
 */
import type { Member, Opening, QueueEntry } from "./types";

/** How long someone has to answer an offer before it moves to the next person. */
export const OFFER_HOURS = 48;

const HOUR = 60 * 60 * 1000;

/**
 * The answer window fits the urgency: up to two days for work that starts
 * later, half the time left when it starts sooner, and two hours for
 * same-day cover such as a sick day.
 */
export function offerWindowHours(opening: Opening, now: Date) {
  const startsIn = (Date.parse(`${opening.start}T08:00:00`) - now.getTime()) / HOUR;
  if (startsIn <= 12) return 2;
  return Math.min(OFFER_HOURS, Math.max(4, Math.floor(startsIn / 2)));
}

export function matchTier(member: Member, opening: Opening): 0 | 1 | 2 | null {
  const i = member.skills.findIndex((s) => s.field === opening.field);
  return i === 0 || i === 1 || i === 2 ? i : null;
}

function key(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]/g, "");
}

/**
 * Required certificates this member does not hold, or that expire before the
 * work starts. Names match loosely, so "Food handler cert." counts as
 * "Food Handler Certificate".
 */
export function missingCredentials(member: Member, opening: Opening) {
  return opening.requiredCredentials.filter((required) => {
    const want = key(required);
    return !member.credentials.some((c) => {
      const have = key(c.name);
      const matches = have === want || have.includes(want) || want.includes(have);
      const current = !c.expires || c.expires >= opening.start;
      return have.length > 2 && matches && current;
    });
  });
}

/** Everything except certificates lines up: used to tell members which certificate would open a door. */
export function eligibleButForCredentials(member: Member, opening: Opening) {
  return basicEligibility(member, opening) && missingCredentials(member, opening).length > 0;
}

export function isEligible(member: Member, opening: Opening) {
  return basicEligibility(member, opening) && missingCredentials(member, opening).length === 0;
}

function basicEligibility(member: Member, opening: Opening) {
  if (member.status !== "available") return false;
  if (matchTier(member, opening) === null) return false;
  if (!member.kinds.includes(opening.kind)) return false;
  if (member.hours !== "either" && member.hours !== opening.hours) return false;
  if (member.availableFrom > opening.start) return false;
  // Unpaid roles only go to people who chose volunteering, and the
  // volunteer plan is for unpaid community roles only.
  const volunteers = member.plan === "volunteer" || member.groups.includes("volunteer");
  if (opening.pay === null && !volunteers) return false;
  if (member.plan === "volunteer" && opening.pay !== null) return false;
  const reachable =
    opening.workplace === "Remote" || member.location === opening.location || member.anyLocation;
  return reachable;
}

function waitingSince(m: Member) {
  return m.lastPlaced ?? m.joined;
}

export function compareCandidates(opening: Opening) {
  return (a: Member, b: Member) => {
    const tier = (matchTier(a, opening) ?? 9) - (matchTier(b, opening) ?? 9);
    if (tier) return tier;
    const city = Number(b.location === opening.location) - Number(a.location === opening.location);
    if (city) return city;
    const wait = waitingSince(a).localeCompare(waitingSince(b));
    if (wait) return wait;
    return a.joined.localeCompare(b.joined);
  };
}

/**
 * Rebuilds the line for an opening. Anyone already offered or who has
 * answered keeps their place; new matches join the waiting part of the line
 * in rule order, so nobody can be pushed ahead of an offer already made.
 */
export function buildQueue(opening: Opening, members: Member[]): QueueEntry[] {
  const byId = new Map(members.map((m) => [m.id, m]));
  const settled = opening.queue.filter((e) => e.state !== "waiting");
  const settledIds = new Set(settled.map((e) => e.memberId));

  const waiting = members
    .filter((m) => !settledIds.has(m.id) && isEligible(m, opening))
    .sort(compareCandidates(opening))
    .map<QueueEntry>((m) => ({
      memberId: m.id,
      tier: matchTier(m, opening) ?? 2,
      sameCity: m.location === opening.location,
      state: "waiting",
      offeredAt: null,
      respondBy: null,
      respondedAt: null,
    }));

  // Settled entries for members who no longer exist are dropped.
  return [...settled.filter((e) => byId.has(e.memberId)), ...waiting];
}

/**
 * Moves an opening forward: expires offers nobody answered in time, then
 * offers the next people in line until every spot has an offer or a yes.
 */
export function advance(opening: Opening, now: Date): Opening {
  if (opening.status !== "open") return opening;
  const nowIso = now.toISOString();
  let queue = opening.queue.map((e) =>
    e.state === "offered" && e.respondBy && e.respondBy < nowIso
      ? { ...e, state: "expired" as const, respondedAt: e.respondBy }
      : e,
  );

  const accepted = queue.filter((e) => e.state === "accepted").length;
  if (accepted >= opening.spots) return { ...opening, queue, status: "filled" };

  let outstanding = queue.filter((e) => e.state === "offered").length;
  queue = queue.map((e) => {
    if (e.state !== "waiting" || accepted + outstanding >= opening.spots) return e;
    outstanding++;
    return {
      ...e,
      state: "offered" as const,
      offeredAt: nowIso,
      respondBy: new Date(now.getTime() + offerWindowHours(opening, now) * HOUR).toISOString(),
    };
  });

  return { ...opening, queue };
}

export function respond(opening: Opening, memberId: string, accept: boolean, now: Date): Opening {
  const queue = opening.queue.map((e) =>
    e.memberId === memberId && e.state === "offered"
      ? { ...e, state: accept ? ("accepted" as const) : ("declined" as const), respondedAt: now.toISOString() }
      : e,
  );
  return advance({ ...opening, queue }, now);
}

/** Where a member stands for an opening: 1 means they are next, or holding the offer. */
export function placeInLine(opening: Opening, memberId: string) {
  if (opening.status !== "open") return null;
  const live = opening.queue.filter((e) => e.state === "waiting" || e.state === "offered");
  const i = live.findIndex((e) => e.memberId === memberId);
  return i === -1 ? null : i + 1;
}

export function queueCounts(opening: Opening) {
  const count = (s: QueueEntry["state"]) => opening.queue.filter((e) => e.state === s).length;
  return {
    waiting: count("waiting"),
    offered: count("offered"),
    accepted: count("accepted"),
    passed: count("declined") + count("expired"),
  };
}
