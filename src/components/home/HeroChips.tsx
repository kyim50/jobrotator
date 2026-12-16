"use client";

import { Pause, Play } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CategoryIcon } from "@/components/jobs/CategoryIcon";
import { jobs, type Job } from "@/data/jobs";
import { cn } from "@/lib/format";
import { useMediaQuery } from "@/lib/hooks";

const INTERVAL_MS = 3200;
// Wide screens show six chips: swap them in a scattered order so it feels organic.
// Phones only show the first two, so rotate just those or nothing visibly changes.
const WIDE_ORDER = [4, 1, 5, 0, 3, 2];
const NARROW_ORDER = [1, 0];

const START = [
  "office-administrator-keystone",
  "frontend-developer-northpoint",
  "staff-accountant-cedarline",
  "general-labourer-keystone",
  "front-desk-agent-lumen-pine",
  "executive-assistant-fernwood",
];
const initial = START.map((id) => jobs.find((j) => j.id === id) as Job);
const initialQueue = jobs.filter((j) => !START.includes(j.id));

/** Chips are small: drop bracketed detail such as "(6-month contract)". */
function chipTitle(title: string) {
  return title.replace(/\s*\(.*\)\s*$/, "");
}

function ChipContent({ job }: { job: Job }) {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-ink text-paper">
        <CategoryIcon category={job.category} className="size-3.5" />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[13px] leading-tight font-semibold text-ink">{chipTitle(job.title)}</span>
        <span className="block truncate text-[11px] leading-tight text-ink-soft">{job.company}</span>
      </span>
    </span>
  );
}

/**
 * One pill that stays put while its contents crossfade: the outgoing role
 * drifts up and fades as the incoming one rises in, both stacked in one cell.
 */
function RoleChip({ job, faded, delay }: { job: Job; faded?: boolean; delay: number }) {
  const [view, setView] = useState<{ current: Job; leaving: Job | null }>({ current: job, leaving: null });
  // When the slot gets a new role, keep the old one around just long enough to fade out.
  if (job.id !== view.current.id) setView({ current: job, leaving: view.current });
  const swapping = view.leaving !== null;

  return (
    <Link
      href={`/jobs?id=${view.current.id}`}
      style={{ animationDelay: `${delay}ms` }}
      className={cn(
        "grid w-full min-w-0 animate-chip-in grid-cols-[minmax(0,1fr)] overflow-hidden rounded-full py-1.5 pr-4 pl-1.5 text-left shadow-[0_8px_24px_-12px_rgb(0_0_0/0.35)] backdrop-blur-md transition-[background-color,translate] duration-300 hover:-translate-y-0.5 hover:bg-white [&>*]:col-start-1 [&>*]:row-start-1",
        faded ? "bg-white/65" : "bg-white/92",
      )}
    >
      {view.leaving && (
        <span
          key={`out-${view.leaving.id}`}
          aria-hidden
          className="pointer-events-none animate-chip-swap-out"
          onAnimationEnd={() => setView((v) => ({ ...v, leaving: null }))}
        >
          <ChipContent job={view.leaving} />
        </span>
      )}
      <span key={view.current.id} className={cn(swapping && "animate-chip-swap-in")}>
        <ChipContent job={view.current} />
      </span>
    </Link>
  );
}

/**
 * Role chips that rotate through the job board, one at a time. They pause on
 * mouse hover or keyboard focus (not touch, which would pause them for good),
 * with the pause button, and for anyone who prefers less motion.
 */
export function HeroChips() {
  // `queue` holds every role not on screen; each tick swaps its head into one slot.
  const [state, setState] = useState({ shown: initial, queue: initialQueue, tick: 0 });
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const wide = useMediaQuery("(min-width: 640px)");
  // Desktop shows the rotation dial instead, so the chips rest there.
  const desktop = useMediaQuery("(min-width: 1024px)");
  const running = !paused && !hovered && !reduceMotion && !desktop;

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setState(({ shown, queue, tick }) => {
        const order = wide ? WIDE_ORDER : NARROW_ORDER;
        const slot = order[tick % order.length];
        const [next, ...rest] = queue;
        const updated = [...shown];
        const replaced = updated[slot];
        updated[slot] = next;
        return { shown: updated, queue: [...rest, replaced], tick: tick + 1 };
      });
    }, INTERVAL_MS);
    return () => clearInterval(timer);
  }, [running, wide]);

  return (
    <div className="flex flex-col gap-2.5">
      {/* Only the chips pause on hover or focus, so the Play button can resume straight away. */}
      <ul
        className="grid grid-cols-1 gap-2.5 sm:grid-cols-3"
        aria-label="Sample roles"
        onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
      >
        {state.shown.map((job, i) => (
          <li key={i} className={cn("min-w-0", i > 1 && "max-sm:hidden")}>
            <RoleChip job={job} faded={i === 0} delay={state.tick === 0 ? 500 + i * 90 : 0} />
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-pressed={paused}
        className="inline-flex items-center gap-1.5 self-end rounded-full bg-black/25 px-3 py-1.5 text-[12px] font-medium text-white backdrop-blur-md transition-colors hover:bg-black/40"
      >
        {paused ? <Play aria-hidden className="size-3" /> : <Pause aria-hidden className="size-3" />}
        {paused ? "Play roles" : "Pause roles"}
      </button>
    </div>
  );
}
