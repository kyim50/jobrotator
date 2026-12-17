"use client";

import { LayoutGrid } from "lucide-react";
import { CATEGORIES, jobs, type Category } from "@/data/jobs";
import { cn } from "@/lib/format";
import { CategoryIcon } from "./CategoryIcon";

const COUNTS = Object.fromEntries(
  CATEGORIES.map((c) => [c, jobs.filter((j) => j.category === c).length]),
) as Record<Category, number>;

/**
 * One tap into a field: a row of icon tiles, one per field, that filters the
 * board. Tapping the active field again shows every role.
 */
export function NicheStrip({
  active,
  onPick,
}: {
  active: string;
  onPick: (category: string | null) => void;
}) {
  return (
    <nav aria-label="Browse by field" className="-mx-5 mb-5 sm:mx-0">
      <ul className="flex snap-x gap-2 overflow-x-auto px-5 pt-1 pb-2 [scrollbar-width:none] sm:px-0 lg:grid lg:grid-cols-9 lg:overflow-visible [&::-webkit-scrollbar]:hidden">
        <li className="snap-start">
          <Niche label="All fields" count={jobs.length} pressed={!active} onClick={() => onPick(null)}>
            <LayoutGrid aria-hidden className="size-5" />
          </Niche>
        </li>
        {CATEGORIES.map((c) => (
          <li key={c} className="snap-start">
            <Niche label={c} count={COUNTS[c]} pressed={active === c} onClick={() => onPick(active === c ? null : c)}>
              <CategoryIcon category={c} className="size-5" />
            </Niche>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function Niche({
  label,
  count,
  pressed,
  onClick,
  children,
}: {
  label: string;
  count: number;
  pressed: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "group flex h-full w-[6.75rem] flex-col items-start gap-3 rounded-2xl border p-3.5 text-left transition-[border-color,background-color,transform] duration-200 hover:-translate-y-0.5 lg:w-full",
        pressed ? "border-ink bg-ink text-paper" : "border-line bg-paper text-fg hover:border-line-strong",
      )}
    >
      <span
        className={cn(
          "grid size-10 place-items-center rounded-xl transition-colors",
          pressed ? "bg-white/15 text-paper" : "bg-surface text-ink group-hover:bg-tint",
        )}
      >
        {children}
      </span>
      <span className="flex flex-col">
        <span className="text-[14px] leading-tight font-medium">{label}</span>
        <span className={cn("mt-0.5 text-[13px]", pressed ? "text-white/75" : "text-mute")}>
          {count} {count === 1 ? "role" : "roles"}
        </span>
      </span>
    </button>
  );
}
