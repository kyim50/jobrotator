"use client";

import {
  ArrowLeft,
  ArrowUpRight,
  Briefcase,
  Building2,
  Calculator,
  CalendarDays,
  Clock,
  HardHat,
  HeartHandshake,
  House,
  Map as MapIcon,
  Monitor,
  RotateCcw,
  Shuffle,
  Smile,
  Sun,
  TrendingUp,
  Users,
  Wallet,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { CategoryIcon } from "@/components/jobs/CategoryIcon";
import { Button } from "@/components/ui/Button";
import { CATEGORIES, JOB_TYPES, jobs, type Category, type Job, type JobType, type Location } from "@/data/jobs";
import { CATEGORY_BLURBS, QUIZ, TYPE_BLURBS, type QuizIcon, type QuizOption } from "@/data/quiz";
import { cn, formatSalary } from "@/lib/format";

const ICONS: Record<QuizIcon, LucideIcon> = {
  monitor: Monitor,
  users: Users,
  "hard-hat": HardHat,
  heart: HeartHandshake,
  calculator: Calculator,
  wrench: Wrench,
  smile: Smile,
  sun: Sun,
  shuffle: Shuffle,
  calendar: CalendarDays,
  briefcase: Briefcase,
  building: Building2,
  map: MapIcon,
  home: House,
  trending: TrendingUp,
  wallet: Wallet,
  zap: Zap,
  clock: Clock,
};

type Result = { category: Category; type: JobType; locations: Location[]; matches: Job[] };

/** Tally every answer's weights and rank the sample roles against the winners. */
function score(answers: QuizOption[]): Result {
  const cat = Object.fromEntries(CATEGORIES.map((c) => [c, 0])) as Record<Category, number>;
  const type = Object.fromEntries(JOB_TYPES.map((t) => [t, 0])) as Record<JobType, number>;
  const locations = new Set<Location>();
  for (const a of answers) {
    for (const [k, v] of Object.entries(a.weights.categories ?? {})) cat[k as Category] += v;
    for (const [k, v] of Object.entries(a.weights.types ?? {})) type[k as JobType] += v;
    a.weights.locations?.forEach((l) => locations.add(l));
  }
  const best = <K extends string>(r: Record<K, number>) =>
    (Object.entries(r) as [K, number][]).sort((x, y) => y[1] - x[1])[0][0];
  const category = best(cat);
  const jobType = best(type);
  const matches = [...jobs]
    .map((j) => ({
      j,
      s: cat[j.category] * 2 + type[j.type] + (locations.has(j.location) ? 2 : 0),
    }))
    .sort((a, b) => b.s - a.s)
    .slice(0, 3)
    .map((x) => x.j);
  return { category, type: jobType, locations: [...locations], matches };
}

export function WorkStyleQuiz() {
  const [answers, setAnswers] = useState<QuizOption[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const step = answers.length;
  const finished = step === QUIZ.length;

  function choose(option: QuizOption) {
    if (picked) return;
    setPicked(option.label);
    // A short beat so the picked state registers before the next question slides in.
    setTimeout(() => {
      setAnswers((a) => [...a, option]);
      setPicked(null);
    }, 280);
  }

  if (finished) return <QuizResult result={score(answers)} onRetake={() => setAnswers([])} />;

  const q = QUIZ[step];
  return (
    <div className="mx-auto flex min-h-full w-full max-w-2xl flex-col px-5 py-8 sm:py-12">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => setAnswers((a) => a.slice(0, -1))}
          disabled={step === 0}
          aria-label="Previous question"
          className="grid size-10 shrink-0 place-items-center rounded-full border border-line text-ink transition-colors hover:border-ink disabled:opacity-30"
        >
          <ArrowLeft aria-hidden className="size-4" />
        </button>
        <div
          className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface"
          role="progressbar"
          aria-label="Quiz progress"
          aria-valuemin={0}
          aria-valuemax={QUIZ.length}
          aria-valuenow={step}
        >
          <div
            className="h-full rounded-full bg-accent transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ width: `${(step / QUIZ.length) * 100}%` }}
          />
        </div>
        <span className="text-sm text-ink-soft tabular-nums">
          {step + 1} of {QUIZ.length}
        </span>
      </div>

      <fieldset key={q.id} className="mt-12 animate-rise sm:mt-16">
        <legend className="font-display text-[clamp(1.9rem,4.5vw,2.75rem)] leading-[1.05] font-medium tracking-[-0.04em] text-balance">
          {q.question}
        </legend>
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          {q.options.map((o, i) => {
            const Icon = ICONS[o.icon];
            const isPicked = picked === o.label;
            return (
              <button
                key={o.label}
                type="button"
                onClick={() => choose(o)}
                aria-pressed={isPicked}
                style={{ animationDelay: `${80 + i * 60}ms` }}
                className={cn(
                  "group flex animate-rise items-center gap-4 rounded-[1.25rem] border p-4 text-left transition-[border-color,background-color,transform] duration-200 active:scale-[0.98]",
                  isPicked ? "border-ink bg-tint" : "border-line bg-paper hover:border-line-strong hover:bg-surface",
                )}
              >
                <span
                  className={cn(
                    "grid size-12 shrink-0 place-items-center rounded-2xl transition-colors",
                    isPicked ? "bg-ink text-paper" : "bg-surface text-ink group-hover:bg-paper",
                  )}
                >
                  <Icon aria-hidden className="size-5" />
                </span>
                <span className="min-w-0">
                  <span className="block font-medium">{o.label}</span>
                  <span className="block text-[14px] text-ink-soft">{o.hint}</span>
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}

/** Links leave the tool by changing the URL, which closes the sheet on its own. */
function QuizResult({ result, onRetake }: { result: Result; onRetake: () => void }) {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-10 sm:py-14" role="status" aria-live="polite">
      <div className="animate-rise rounded-[1.75rem] bg-ink p-7 text-paper sm:p-10">
        <p className="inline-flex rounded-full border border-white/40 px-3 py-1 text-[13px] font-medium">Your work style</p>
        <h3 className="mt-5 font-display text-[clamp(1.9rem,4.5vw,2.9rem)] leading-[1.05] font-medium tracking-[-0.04em] text-balance">
          You would thrive in <span className="text-accent">{result.category}</span>, with {TYPE_BLURBS[result.type]}.
        </h3>
        <p className="mt-4 max-w-lg leading-relaxed text-white/75">{CATEGORY_BLURBS[result.category]}</p>
        <div className="mt-7 flex flex-wrap gap-2.5">
          <Button href={`/jobs?category=${encodeURIComponent(result.category)}`} variant="light">
            See {result.category} roles
            <ArrowUpRight aria-hidden className="size-4" />
          </Button>
          <Button variant="outline-light" onClick={onRetake}>
            <RotateCcw aria-hidden className="size-4" />
            Retake quiz
          </Button>
        </div>
      </div>

      <h4 className="mt-10 font-display text-xl font-medium tracking-[-0.03em]">Your top matches</h4>
      <ul className="mt-4 grid gap-3 sm:grid-cols-3">
        {result.matches.map((job, i) => (
          <li key={job.id} className="animate-rise" style={{ animationDelay: `${150 + i * 90}ms` }}>
            <Link
              href={`/jobs?id=${job.id}`}
              className="group flex h-full flex-col rounded-[1.25rem] bg-surface p-4 transition-colors hover:bg-tint"
            >
              <span className="grid size-10 place-items-center rounded-full bg-paper">
                <CategoryIcon category={job.category} className="size-4" />
              </span>
              <span className="mt-6 font-medium leading-snug">{job.title}</span>
              <span className="mt-1 text-[14px] text-ink-soft">
                {job.location} · {job.type}
              </span>
              {job.salary && <span className="mt-auto pt-3 text-[14px] font-medium">{formatSalary(job.salary)}</span>}
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-[14px] text-mute">
        A light-hearted guide based on your answers, matched against our sample listings.
      </p>
    </div>
  );
}
