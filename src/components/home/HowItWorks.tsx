"use client";

import {
  CalendarCheck,
  ClipboardList,
  FileSearch,
  Handshake,
  RefreshCw,
  UserRoundSearch,
  type LucideIcon,
} from "lucide-react";
import { useRef, useState, type KeyboardEvent } from "react";
import { Container, SectionHeading } from "@/components/ui/SectionHeading";
import { cn } from "@/lib/format";

type Step = { icon: LucideIcon; title: string; body: string };

const TABS: { id: string; label: string; steps: Step[] }[] = [
  {
    id: "candidates",
    label: "For Candidates",
    steps: [
      {
        icon: UserRoundSearch,
        title: "Tell us what you want",
        body: "Search open roles or share your CV and preferences: the work, the hours and the places that suit you.",
      },
      {
        icon: CalendarCheck,
        title: "Meet the right employers",
        body: "We match you with roles that fit and help you prepare, so every interview is one worth your time.",
      },
      {
        icon: RefreshCw,
        title: "Start, then keep moving",
        body: "We check in after your first day, and when you are ready for something new, we line up the next opportunity.",
      },
    ],
  },
  {
    id: "employers",
    label: "For Employers",
    steps: [
      {
        icon: ClipboardList,
        title: "Share the brief",
        body: "Tell us about the role, the team and the timeline. One conversation gives us what we need to start.",
      },
      {
        icon: FileSearch,
        title: "Review a shortlist",
        body: "We source and screen candidates, then send you a focused shortlist of people ready to interview.",
      },
      {
        icon: Handshake,
        title: "Place and rotate",
        body: "We support onboarding and can rotate temporary or seasonal staff as your demand changes.",
      },
    ],
  },
];

export function HowItWorks() {
  const [active, setActive] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const last = TABS.length - 1;
    const next =
      e.key === "ArrowRight" ? (active === last ? 0 : active + 1)
      : e.key === "ArrowLeft" ? (active === 0 ? last : active - 1)
      : e.key === "Home" ? 0
      : e.key === "End" ? last
      : null;
    if (next === null) return;
    e.preventDefault();
    setActive(next);
    tabRefs.current[next]?.focus();
  }

  const tab = TABS[active];

  return (
    <section aria-labelledby="how-title" className="py-24 sm:py-32">
      <Container>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            id="how-title"
            eyebrow="How it works"
            title="A smooth process from first hello to first day."
          />
          <div
            role="tablist"
            aria-label="Choose a path"
            onKeyDown={onKeyDown}
            className="relative grid grid-cols-2 self-start rounded-full bg-surface p-1 lg:self-auto"
          >
            {/* The highlight slides between tabs; both tabs share one width so it can. */}
            <span
              aria-hidden
              className="absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-ink transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ transform: `translateX(${active * 100}%)` }}
            />
            {TABS.map((t, i) => (
              <button
                key={t.id}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                id={`tab-${t.id}`}
                type="button"
                role="tab"
                aria-selected={i === active}
                aria-controls={`panel-${t.id}`}
                tabIndex={i === active ? 0 : -1}
                onClick={() => setActive(i)}
                className={cn(
                  "relative rounded-full px-5 py-2.5 text-sm font-medium whitespace-nowrap transition-colors duration-300 sm:px-6",
                  i === active ? "text-paper" : "text-ink-soft hover:text-ink",
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div
          key={tab.id}
          id={`panel-${tab.id}`}
          role="tabpanel"
          aria-labelledby={`tab-${tab.id}`}
          tabIndex={0}
          className="mt-12 rounded-[2rem]"
        >
          <ol className="grid gap-4 md:grid-cols-3">
            {tab.steps.map((step, i) => (
              <li
                key={step.title}
                style={{ animationDelay: `${i * 70}ms` }}
                className="flex animate-rise flex-col rounded-[1.5rem] bg-surface p-6 sm:p-7"
              >
                <div className="flex items-center justify-between">
                  <span className="grid size-12 place-items-center rounded-2xl bg-paper text-ink">
                    <step.icon aria-hidden className="size-5" />
                  </span>
                  <span className="font-display text-sm font-medium text-mute">
                    Step {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="mt-10 font-display text-2xl font-medium tracking-[-0.03em]">{step.title}</h3>
                <p className="mt-3 leading-relaxed text-ink-soft">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
