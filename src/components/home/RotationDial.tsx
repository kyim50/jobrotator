"use client";

import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { CategoryIcon } from "@/components/jobs/CategoryIcon";
import { LogoMark } from "@/components/layout/Logo";
import { jobs, type Job } from "@/data/jobs";
import { cn, formatSalary } from "@/lib/format";
import { useMediaQuery } from "@/lib/hooks";

const DIAL_IDS = [
  "frontend-developer-northpoint",
  "line-cook-rotational-lumen-pine",
  "rpn-float-pool-riverbend",
  "site-supervisor-rotational-keystone",
  "staff-accountant-cedarline",
  "customer-support-specialist-brightdesk",
  "front-desk-agent-lumen-pine",
  "executive-assistant-fernwood",
  "general-labourer-keystone",
  "cloud-support-engineer-trillium",
];
const ROLES = DIAL_IDS.map((id) => jobs.find((j) => j.id === id) as Job);
const N = ROLES.length;
const STEP = 360 / N;
const RADIUS = 150; // px, centre of the ring to the centre of each icon
const INTERVAL_MS = 3200;

const mod = (n: number, m: number) => ((n % m) + m) % m;
const shortTitle = (t: string) => t.replace(/\s*\(.*\)\s*$/, "").replace(/,.*$/, "");

/**
 * The hero's signature piece: roles sit on a dial that turns one step at a
 * time, bringing a new role to the top. It can be dragged, clicked, stepped
 * with buttons or arrow keys, and it pauses on hover, focus or request.
 */
export function RotationDial() {
  // `turn` only ever counts up or down, so the dial keeps spinning the same way
  // instead of unwinding when it passes the last role.
  const [turn, setTurn] = useState(0);
  const [drag, setDrag] = useState<number | null>(null); // live drag offset, degrees
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const dialRef = useRef<HTMLDivElement>(null);
  const dragStart = useRef<{ angle: number; moved: boolean } | null>(null);

  const active = mod(turn, N);
  const job = ROLES[active];
  const rotation = -turn * STEP + (drag ?? 0);
  const running = !paused && !hovered && drag === null && !reduceMotion;

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setTurn((x) => x + 1), INTERVAL_MS);
    return () => clearInterval(t);
  }, [running]);

  /** Bring role i to the top by the shortest way round. */
  function goTo(i: number) {
    let diff = mod(i - active, N);
    if (diff > N / 2) diff -= N;
    setTurn((x) => x + diff);
  }

  function angleOf(e: PointerEvent) {
    const r = dialRef.current!.getBoundingClientRect();
    return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI;
  }

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    dragStart.current = { angle: angleOf(e), moved: false };
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    const start = dragStart.current;
    if (!start) return;
    let delta = angleOf(e) - start.angle;
    delta = ((delta + 540) % 360) - 180;
    if (!start.moved && Math.abs(delta) < 4) return;
    if (!start.moved) {
      start.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    setDrag(delta);
  }

  function endDrag() {
    const start = dragStart.current;
    dragStart.current = null;
    if (!start?.moved || drag === null) return;
    setTurn((x) => Math.round(x - drag / STEP));
    setDrag(null);
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      setTurn((x) => x + 1);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      setTurn((x) => x - 1);
    }
  }

  const moving = drag === null ? "transition-transform duration-700 ease-[cubic-bezier(0.65,0,0.35,1)]" : "";

  return (
    <div
      className="flex h-full flex-col items-center justify-between gap-6 p-6 text-paper xl:p-8"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <div className="flex w-full items-center justify-between gap-3">
        <p className="inline-flex items-center gap-2 rounded-full border border-white/25 px-3 py-1 text-[12px] font-medium text-white/85">
          The rotation
        </p>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[12px] font-medium text-white transition-colors hover:bg-white/20"
        >
          {paused ? <Play aria-hidden className="size-3" /> : <Pause aria-hidden className="size-3" />}
          {paused ? "Play" : "Pause"}
        </button>
      </div>

      {/* The dial */}
      <div
        role="group"
        aria-roledescription="dial"
        aria-label="Roles on rotation. Use the arrow keys to turn."
        tabIndex={0}
        onKeyDown={onKeyDown}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        className="relative grid size-[360px] shrink-0 cursor-grab touch-none place-items-center rounded-full select-none active:cursor-grabbing"
      >
        {/* Marker at 12 o'clock */}
        <span aria-hidden className="absolute -top-1 left-1/2 z-10 h-4 w-1.5 -translate-x-1/2 rounded-full bg-accent" />
        <div
          ref={dialRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          className={cn("absolute inset-0 rounded-full", moving)}
          style={{ transform: `rotate(${rotation}deg)` }}
        >
          <div aria-hidden className="absolute inset-[30px] rounded-full border border-dashed border-white/15" />
          <div aria-hidden className="absolute inset-[78px] rounded-full border border-white/10 bg-white/[0.03]" />
          <div aria-hidden className="absolute inset-0 grid place-items-center">
            <LogoMark className="size-20 text-paper/90" />
          </div>
          {ROLES.map((r, i) => {
            const isActive = i === active;
            const angle = i * STEP;
            return (
              <button
                key={r.id}
                type="button"
                tabIndex={-1}
                onClick={() => goTo(i)}
                aria-label={`Show ${r.title}`}
                aria-pressed={isActive}
                className={cn("absolute top-1/2 left-1/2", moving)}
                style={{
                  transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(-${RADIUS}px) rotate(${-angle - rotation}deg)`,
                }}
              >
                <span
                  className={cn(
                    "grid place-items-center rounded-full border transition-[width,height,background-color,color,border-color] duration-500",
                    isActive
                      ? "size-14 border-accent bg-accent text-ink"
                      : "size-11 border-white/15 bg-white/[0.06] text-white/80 hover:border-white/40 hover:text-white",
                  )}
                >
                  <CategoryIcon category={r.category} className={isActive ? "size-6" : "size-[18px]"} />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* The role at the top of the dial */}
      <div className="flex w-full items-end justify-between gap-4">
        <div key={job.id} className="min-w-0 animate-rise" aria-live="polite">
          <p className="text-[12px] font-medium text-accent">
            {job.category} · {job.type}
          </p>
          <p className="mt-1 truncate font-display text-2xl font-medium tracking-[-0.03em]">{shortTitle(job.title)}</p>
          <p className="mt-0.5 truncate text-[13px] text-white/70">
            {job.company} · {job.location}
          </p>
          {job.salary && <p className="mt-0.5 text-[13px] font-medium text-white">{formatSalary(job.salary)}</p>}
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => setTurn((x) => x - 1)}
            aria-label="Previous role"
            className="grid size-9 place-items-center rounded-full border border-white/25 transition-colors hover:border-white/70"
          >
            <ChevronLeft aria-hidden className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => setTurn((x) => x + 1)}
            aria-label="Next role"
            className="grid size-9 place-items-center rounded-full border border-white/25 transition-colors hover:border-white/70"
          >
            <ChevronRight aria-hidden className="size-4" />
          </button>
          <Link
            href={`/jobs?id=${job.id}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-paper px-4 text-[13px] font-medium text-ink transition-colors hover:bg-white"
          >
            View role
            <ArrowUpRight aria-hidden className="size-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
