import { PAY_PERIOD_LABELS } from "@/data/jobs";
import type { Salary } from "@/data/jobs";

const dateFormat = new Intl.DateTimeFormat("en-CA", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export function formatDate(iso: string) {
  return dateFormat.format(new Date(`${iso}T00:00:00Z`));
}

function money(value: number, compact: boolean) {
  if (compact && value >= 1000) return `$${Math.round(value / 1000)}k`;
  return `$${value.toLocaleString("en-CA")}`;
}

/** "$82k to $104k a year" or "$34 to $40 an hour" */
export function formatSalary(salary: Salary | undefined, compact = true) {
  if (!salary) return null;
  const unit = PAY_PERIOD_LABELS[salary.period].unit;
  if (salary.min === salary.max) return `${money(salary.min, compact)} ${unit}`;
  return `${money(salary.min, compact)} to ${money(salary.max, compact)} ${unit}`;
}

export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}
