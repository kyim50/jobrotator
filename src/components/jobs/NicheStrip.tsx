"use client";

import { LayoutGrid } from "lucide-react";
import Image, { type StaticImageData } from "next/image";
import chef from "@/assets/bubble-chef.jpg";
import crew from "@/assets/bubble-crew.jpg";
import frontDesk from "@/assets/bubble-front-desk.jpg";
import accountant from "@/assets/face-accountant.jpg";
import dev from "@/assets/face-dev.jpg";
import nurse from "@/assets/face-nurse.jpg";
import support from "@/assets/face-support.jpg";
import hospitality from "@/assets/hotel-lobby.jpg";
import { CATEGORIES, jobs, type Category } from "@/data/jobs";
import { cn } from "@/lib/format";

const PHOTOS: Record<Category, StaticImageData> = {
  Tech: dev,
  Finance: accountant,
  Culinary: chef,
  Hospitality: hospitality,
  Healthcare: nurse,
  Administrative: frontDesk,
  Construction: crew,
  "Customer Service": support,
};

const COUNTS = Object.fromEntries(
  CATEGORIES.map((c) => [c, jobs.filter((j) => j.category === c).length]),
) as Record<Category, number>;

/**
 * One tap into a field: a row of portraits, one per niche, that filters the
 * board. Tapping the active niche again shows every role.
 */
export function NicheStrip({
  active,
  onPick,
}: {
  active: string;
  onPick: (category: string | null) => void;
}) {
  return (
    <nav aria-label="Browse by field" className="-mx-4 mb-5 sm:mx-0">
      <ul className="flex snap-x gap-1 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden">
        <li className="snap-start">
          <Niche label="All fields" count={jobs.length} pressed={!active} onClick={() => onPick(null)}>
            <span className="grid size-full place-items-center bg-surface text-ink">
              <LayoutGrid aria-hidden className="size-5" />
            </span>
          </Niche>
        </li>
        {CATEGORIES.map((c) => (
          <li key={c} className="snap-start">
            <Niche
              label={c}
              count={COUNTS[c]}
              pressed={active === c}
              onClick={() => onPick(active === c ? null : c)}
            >
              <Image src={PHOTOS[c]} alt="" fill sizes="64px" className="object-cover" />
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
      className="group flex w-[5.5rem] flex-col items-center gap-2 rounded-2xl px-1 py-2 text-center transition-colors hover:bg-surface"
    >
      <span
        className={cn(
          "relative size-14 overflow-hidden rounded-full ring-2 ring-offset-2 ring-offset-paper transition-[box-shadow,transform] duration-300 group-hover:scale-105",
          pressed ? "ring-ink" : "ring-transparent",
        )}
      >
        {children}
      </span>
      <span className={cn("text-[13px] leading-tight", pressed ? "font-semibold text-ink" : "font-medium text-ink-soft")}>
        {label}
        <span className="block text-[12px] font-normal text-mute">
          {count} {count === 1 ? "role" : "roles"}
        </span>
      </span>
    </button>
  );
}
