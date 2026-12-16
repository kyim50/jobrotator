"use client";

import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import chef from "@/assets/bubble-chef.jpg";
import crew from "@/assets/bubble-crew.jpg";
import frontDesk from "@/assets/bubble-front-desk.jpg";
import office from "@/assets/bubble-office.jpg";
import accountant from "@/assets/face-accountant.jpg";
import cloud from "@/assets/face-cloud.jpg";
import dev from "@/assets/face-dev.jpg";
import labourer from "@/assets/face-labourer.jpg";
import nurse from "@/assets/face-nurse.jpg";
import support from "@/assets/face-support.jpg";
import { jobs, type Job } from "@/data/jobs";
import { formatSalary } from "@/lib/format";
import { useMediaQuery } from "@/lib/hooks";

const DIAL: { id: string; face: StaticImageData }[] = [
  { id: "frontend-developer-northpoint", face: dev },
  { id: "line-cook-rotational-lumen-pine", face: chef },
  { id: "rpn-float-pool-riverbend", face: nurse },
  { id: "site-supervisor-rotational-keystone", face: crew },
  { id: "staff-accountant-cedarline", face: accountant },
  { id: "customer-support-specialist-brightdesk", face: support },
  { id: "front-desk-agent-lumen-pine", face: frontDesk },
  { id: "executive-assistant-fernwood", face: office },
  { id: "general-labourer-keystone", face: labourer },
  { id: "cloud-support-engineer-trillium", face: cloud },
];
const ROLES = DIAL.map((d) => ({ job: jobs.find((j) => j.id === d.id) as Job, face: d.face }));
const N = ROLES.length;
const STEP = 360 / N;
const SIZE = 380; // dial diameter, px
const RADIUS = 160; // centre of the dial to the centre of each portrait
const SPEED = -6; // degrees per second while turning on its own (one person every 6s)

const mod = (n: number, m: number) => ((n % m) + m) % m;
const shortTitle = (t: string) => t.replace(/\s*\(.*\)\s*$/, "").replace(/,.*$/, "");
/** Index of the person nearest the pointer for a given dial angle. */
const indexAt = (angle: number) => mod(Math.round(-angle / STEP), N);

/** Placement and "nearness to the pointer" styling for one portrait. */
function portraitStyle(i: number, angle: number) {
  const base = i * STEP;
  // How far this person is from 12 o'clock, in degrees (0 = right under the pointer).
  const off = Math.abs(((base + angle + 540) % 360) - 180);
  const t = Math.max(0, 1 - off / (STEP * 0.85)); // 1 at the top, fading to 0 a slot away
  const eased = t * t * (3 - 2 * t);
  return {
    slot: `translate(-50%, -50%) rotate(${base + angle}deg) translateY(-${RADIUS}px) rotate(${-(base + angle)}deg)`,
    face: {
      transform: `scale(${1 + 0.32 * eased})`,
      filter: `grayscale(${1 - eased})`,
      opacity: String(0.55 + 0.45 * eased),
      boxShadow: `0 0 0 3px #111111, 0 0 0 ${3 + 2 * eased}px rgba(233,180,60,${eased}), 0 0 0 1px rgba(255,255,255,${0.18 * (1 - eased)})`,
    },
  };
}

/**
 * The hero's signature piece: people sit on a dial shaped like the logo and
 * it turns slowly and continuously. Whoever passes under the pointer warms
 * up gradually and their role shows in the still centre. Hover, focus, Pause
 * and reduced motion ease it to a stop on the nearest person; drag, click,
 * buttons and arrow keys glide it.
 */
export function RotationDial() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  // The dial only shows on desktop; elsewhere (and while scrolled out of view)
  // its animation loop does not run at all.
  const desktop = useMediaQuery("(min-width: 1024px)");
  const [inView, setInView] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const ringRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const faceRefs = useRef<(HTMLSpanElement | null)[]>([]);
  // Motion state lives in a ref and is applied directly each frame, so React
  // only re-renders when the person under the pointer changes.
  const motion = useRef({ angle: 0, velocity: 0, target: null as number | null, dragging: false, lastPointer: 0, moved: false });
  const running = !paused && !hovered && !reduceMotion;
  const runningRef = useRef(running);
  const reduceRef = useRef(reduceMotion);
  useEffect(() => {
    runningRef.current = running;
    reduceRef.current = reduceMotion;
  }, [running, reduceMotion]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || !desktop) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [desktop]);

  useEffect(() => {
    if (!desktop || !inView) return;
    let frame = 0;
    let last = performance.now();
    const m = motion.current;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!m.dragging) {
        if (m.target !== null) {
          // Glide toward a chosen person.
          const k = reduceRef.current ? 1 : 1 - Math.exp(-dt * 7);
          m.angle += (m.target - m.angle) * k;
          m.velocity = 0;
          if (Math.abs(m.target - m.angle) < 0.02) {
            m.angle = m.target;
            m.target = null;
          }
        } else {
          // Ease the speed toward turning or stopped, never jumping between them.
          const goal = runningRef.current ? SPEED : 0;
          m.velocity += (goal - m.velocity) * (1 - Math.exp(-dt * 3));
          m.angle += m.velocity * dt;
          // Once it has slowed right down, settle on the nearest person.
          if (!runningRef.current && Math.abs(m.velocity) < 0.4) {
            const nearest = Math.round(m.angle / STEP) * STEP;
            if (Math.abs(nearest - m.angle) > 0.02) m.target = nearest;
          }
        }
      }
      if (ringRef.current) ringRef.current.style.transform = `rotate(${m.angle}deg)`;
      for (let i = 0; i < N; i++) {
        const s = portraitStyle(i, m.angle);
        const slot = slotRefs.current[i];
        const face = faceRefs.current[i];
        if (slot) slot.style.transform = s.slot;
        if (face) Object.assign(face.style, s.face);
      }
      const now_active = indexAt(m.angle);
      setActive((a) => (a === now_active ? a : now_active));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [desktop, inView]);

  /** Glide so person `i` sits under the pointer, the short way round. */
  function goTo(i: number) {
    const m = motion.current;
    const current = Math.round(-m.angle / STEP);
    let diff = mod(i - mod(current, N), N);
    if (diff > N / 2) diff -= N;
    m.target = -(current + diff) * STEP;
  }
  const step = (dir: 1 | -1) => goTo(mod(indexAt(motion.current.target ?? motion.current.angle) + dir, N));

  function pointerAngle(e: PointerEvent) {
    const r = e.currentTarget.getBoundingClientRect();
    return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI;
  }
  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    Object.assign(motion.current, { dragging: true, moved: false, lastPointer: pointerAngle(e), target: null, velocity: 0 });
  }
  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    const m = motion.current;
    if (!m.dragging) return;
    const a = pointerAngle(e);
    const delta = ((a - m.lastPointer + 540) % 360) - 180;
    if (!m.moved && Math.abs(delta) < 3) return;
    if (!m.moved) {
      m.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    m.angle += delta;
    m.lastPointer = a;
  }
  function endDrag() {
    const m = motion.current;
    if (!m.dragging) return;
    m.dragging = false;
    if (m.moved) m.target = Math.round(m.angle / STEP) * STEP;
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      step(1);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      step(-1);
    }
  }

  const { job } = ROLES[active];

  return (
    <div
      ref={rootRef}
      className="flex h-full flex-col items-center justify-between gap-5 p-6 text-paper xl:p-8"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <div className="flex w-full items-center justify-between gap-3">
        <p className="inline-flex items-center rounded-full border border-white/25 px-3 py-1 text-[12px] font-medium text-white/85">
          People on rotation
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

      <div
        role="group"
        aria-roledescription="dial"
        aria-label="Roles on rotation. Use the arrow keys to turn."
        tabIndex={0}
        onKeyDown={onKeyDown}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        className="relative shrink-0 cursor-grab touch-none rounded-full select-none active:cursor-grabbing"
        style={{ width: SIZE, height: SIZE }}
      >
        {/* Pointer at 12 o'clock */}
        <svg aria-hidden width="18" height="12" viewBox="0 0 18 12" className="absolute -top-4 left-1/2 z-20 -translate-x-1/2 text-accent">
          <path d="M2 2h14L9 10z" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        </svg>

        {/* The logo-shaped ring turns with the people */}
        <div ref={ringRef} aria-hidden className="absolute inset-[10px]">
          <svg viewBox="0 0 32 32" className="size-full text-white/[0.13]" fill="none">
            <g transform="rotate(-30 16 16)" stroke="currentColor" strokeWidth="0.55" strokeLinecap="round">
              <path d="M2.2 13.3A14 14 0 0 1 29.8 13.3" />
              <path d="M29.8 18.7A14 14 0 0 1 2.2 18.7" />
            </g>
          </svg>
        </div>

        {ROLES.map(({ job: r, face }, i) => {
          const s = portraitStyle(i, 0);
          return (
            <button
              key={r.id}
              ref={(el) => {
                slotRefs.current[i] = el;
              }}
              type="button"
              tabIndex={-1}
              onClick={() => !motion.current.moved && goTo(i)}
              aria-label={`Show ${r.title}`}
              aria-pressed={i === active}
              className="absolute top-1/2 left-1/2"
              style={{ transform: s.slot }}
            >
              <span
                ref={(el) => {
                  faceRefs.current[i] = el;
                }}
                className="relative block size-14 overflow-hidden rounded-full"
                style={s.face}
              >
                <Image src={face} alt="" fill sizes="80px" className="object-cover" draggable={false} />
              </span>
            </button>
          );
        })}

        {/* Still centre: the person under the pointer */}
        <div className="pointer-events-none absolute inset-[92px] grid place-items-center rounded-full border border-white/10 bg-white/[0.04] p-5 text-center">
          <div key={job.id} className="animate-[fade-swap_0.6s_cubic-bezier(0.22,1,0.36,1)_both]" aria-live="polite">
            <p className="text-[11px] font-medium tracking-[0.08em] text-accent uppercase">{job.category}</p>
            <p className="mt-2 font-display text-[1.35rem] leading-[1.1] font-medium tracking-[-0.03em] text-balance">
              {shortTitle(job.title)}
            </p>
            <p className="mt-1.5 text-[12px] text-white/65">
              {job.company}
              <br />
              {job.location}
            </p>
            <p className="mt-2 text-[13px] font-medium">
              {job.salary ? formatSalary(job.salary) : "Pay discussed at interview"}
            </p>
            <p className="mt-0.5 text-[11px] text-white/55">{job.type}</p>
          </div>
        </div>
      </div>

      <div className="flex w-full items-center justify-between gap-3">
        <p className="text-[13px] text-white/60 tabular-nums">
          <span className="text-white">{String(active + 1).padStart(2, "0")}</span> / {String(N).padStart(2, "0")}
        </p>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Previous role"
            className="grid size-9 place-items-center rounded-full border border-white/25 transition-colors hover:border-white/70"
          >
            <ChevronLeft aria-hidden className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => step(1)}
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
