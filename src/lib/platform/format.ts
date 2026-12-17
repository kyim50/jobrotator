import { PAY_PERIOD_LABELS } from "@/data/jobs";
import type { Opening } from "./types";

const dateFmt = new Intl.DateTimeFormat("en-CA", { month: "short", day: "numeric", timeZone: "UTC" });
const dateYearFmt = new Intl.DateTimeFormat("en-CA", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/** "Dec 19" for a YYYY-MM-DD date. */
export function shortDate(iso: string, withYear = false) {
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso);
  return (withYear ? dateYearFmt : dateFmt).format(d);
}

export function dateRange(start: string, end: string | null) {
  if (!end) return `From ${shortDate(start)}`;
  if (start === end) return shortDate(start);
  return `${shortDate(start)} to ${shortDate(end)}`;
}

/** Whole weeks or days between two dates, for "2 weeks of cover". */
export function duration(start: string, end: string | null) {
  if (!end) return "Ongoing";
  const days = Math.round((Date.parse(end) - Date.parse(start)) / 86_400_000) + 1;
  if (days <= 1) return "1 day";
  if (days < 14) return `${days} days`;
  if (days < 70) return `${Math.round(days / 7)} weeks`;
  return `${Math.round(days / 30)} months`;
}

export function formatPay(pay: Opening["pay"]) {
  if (!pay) return "Volunteer";
  const amount =
    pay.period === "year" ? `$${Math.round(pay.amount / 1000)}k` : `$${pay.amount.toLocaleString("en-CA")}`;
  return amount + PAY_PERIOD_LABELS[pay.period].short;
}

/** "in 47 hours", "in 2 days", "now". */
export function timeLeft(iso: string, now = Date.now()) {
  const ms = Date.parse(iso) - now;
  if (ms <= 0) return "now";
  const hours = Math.floor(ms / 3_600_000);
  if (hours < 1) return `in ${Math.max(1, Math.round(ms / 60_000))} minutes`;
  if (hours < 48) return `in ${hours} ${hours === 1 ? "hour" : "hours"}`;
  return `in ${Math.round(hours / 24)} days`;
}

export function timeAgo(iso: string, now = Date.now()) {
  const ms = now - Date.parse(iso);
  const mins = Math.round(ms / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
  const days = Math.round(hours / 24);
  return `${days} ${days === 1 ? "day" : "days"} ago`;
}

export function ordinal(n: number) {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

export const TIER_LABELS = ["Primary skill", "Second skill", "Third skill"] as const;
