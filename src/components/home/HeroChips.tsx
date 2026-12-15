"use client";

import { Pause, Play } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CategoryIcon } from "@/components/jobs/CategoryIcon";
import { jobs, type Job } from "@/data/jobs";
import { cn } from "@/lib/format";
import { useMediaQuery } from "@/lib/hooks";

const SLOTS = 6;
const INTERVAL_MS = 2600;
// Swap slots in a scattered order so the motion feels organic, not like a ticker.
const SLOT_ORDER = [4, 1, 5, 0, 3, 2];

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

function RoleChip({ job, faded, delay }: { job: Job; faded?: boolean; delay: number }) {
  return (
    <Link
      href={`/jobs?id=${job.id}`}
      style={{ animationDelay: `${delay}ms` }}
      className={cn(
        "flex w-full min-w-0 animate-chip-in items-center gap-2.5 rounded-full py-1.5 pr-4 pl-1.5 text-left shadow-[0_8px_24px_-12px_rgb(0_0_0/0.35)] backdrop-blur-md transition-[background-color,translate] duration-300 hover:-translate-y-0.5 hover:bg-white",
        faded ? "bg-white/65" : "bg-white/92",
      )}
    >
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-ink text-paper">
        <CategoryIcon category={job.category} className="size-3.5" />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[13px] leading-tight font-semibold text-ink">{job.title}</span>
        <span className="block truncate text-[11px] leading-tight text-ink-soft">{job.company}</span>
      </span>
    </Link>
  );
}

/**
 * Role chips that rotate through the job board, one at a time. They pause on
 * hover or focus, with the pause button, and for anyone who prefers less motion.
 */
export function HeroChips() {
  // `queue` holds every role not on screen; each tick swaps its head into one slot.
  const [state, setState] = useState({ shown: initial, queue: initialQueue, tick: 0 });
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const running = !paused && !hovered && !reduceMotion;

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setState(({ shown, queue, tick }) => {
        const slot = SLOT_ORDER[tick % SLOTS];
        const [next, ...rest] = queue;
        const updated = [...shown];
        const replaced = updated[slot];
        updated[slot] = next;
        return { shown: updated, queue: [...rest, replaced], tick: tick + 1 };
      });
    }, INTERVAL_MS);
    return () => clearInterval(timer);
  }, [running]);

  return (
    <div
      className="flex flex-col gap-2.5"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
    >
      <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-3" aria-label="Sample roles">
        {state.shown.map((job, i) => (
          <li key={`${i}-${job.id}`} className={cn("min-w-0", i > 1 && "max-sm:hidden")}>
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
