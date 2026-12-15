import { ArrowDownRight, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { CategoryIcon } from "@/components/jobs/CategoryIcon";
import { jobs, type Job } from "@/data/jobs";
import { cn } from "@/lib/format";
import interview from "@/assets/interview.jpg";

const CHIP_ROWS = [
  ["office-administrator-keystone", "frontend-developer-northpoint", "staff-accountant-cedarline"],
  ["general-labourer-keystone", "front-desk-agent-lumen-pine", "executive-assistant-fernwood"],
];

const byId = (id: string) => jobs.find((j) => j.id === id) as Job;

function RoleChip({ job, faded }: { job: Job; faded?: boolean }) {
  return (
    <Link
      href={`/jobs?id=${job.id}`}
      className={cn(
        "flex w-full min-w-0 items-center gap-2.5 rounded-full py-1.5 pr-4 pl-1.5 text-left shadow-[0_8px_24px_-12px_rgb(0_0_0/0.35)] backdrop-blur-md transition-[background-color,transform] duration-300 hover:-translate-y-0.5 hover:bg-white",
        faded ? "bg-white/60" : "bg-white/92",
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

/** The large photo card under the hero, with role chips floating over it. */
export function HeroStage() {
  return (
    <div className="relative isolate flex min-h-[560px] animate-rise flex-col overflow-hidden rounded-[1.75rem] bg-taupe text-paper [animation-delay:300ms] sm:min-h-[520px] sm:rounded-[2rem] lg:min-h-[600px]">
      <Image
        src={interview}
        alt="A smiling recruiter in a yellow blouse sits at a table with a laptop, interviewing a candidate"
        fill
        priority
        placeholder="blur"
        sizes="(min-width: 1320px) 1256px, 100vw"
        className="-z-10 object-cover object-[62%_30%]"
      />
      {/* Shade the left and bottom so the text and chips stay readable over the photo. */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,rgb(28_25_22/0.8)_0%,rgb(28_25_22/0.35)_55%,transparent_75%)] lg:hidden"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 max-lg:hidden bg-[linear-gradient(90deg,rgb(28_25_22/0.62)_0%,rgb(28_25_22/0.18)_42%,transparent_62%),linear-gradient(0deg,rgb(28_25_22/0.42)_0%,transparent_38%)]"
      />

      <div className="flex items-start justify-between gap-3 p-4 sm:p-6">
        <Link
          href="/jobs"
          className="inline-flex items-center gap-2 rounded-full bg-white/90 py-1.5 pr-3 pl-1.5 text-[13px] font-medium text-ink backdrop-blur-md transition-colors hover:bg-white"
        >
          <span className="rounded-full border border-line-strong px-2.5 py-0.5 text-[11px] text-ink-soft">
            Now hiring
          </span>
          Browse roles
          <ChevronRight aria-hidden className="size-4" />
        </Link>
        <Link
          href="/jobs"
          className="hidden items-center gap-1.5 rounded-full bg-black/25 px-4 py-2 text-[13px] font-medium text-white backdrop-blur-md transition-colors hover:bg-black/40 sm:inline-flex"
        >
          Find yours
          <ArrowDownRight aria-hidden className="size-4" />
        </Link>
      </div>

      <div className="mt-auto grid gap-6 p-5 sm:p-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)] lg:items-end lg:gap-8">
        <div className="max-w-md">
          <p className="inline-flex rounded-full border border-white/45 px-3 py-1 text-[11px] font-medium text-white">
            Job opportunities
          </p>
          <h2 className="mt-4 font-display text-[clamp(1.75rem,3.2vw,2.6rem)] leading-[1.05] font-normal tracking-[-0.035em] text-balance text-white">
            The right role starts with the right conversation.
          </h2>
          <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-white/85">
            Job Rotator matches people with work that fits their skills and schedule, so you can
            focus on what comes next.
          </p>
        </div>

        <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-3" aria-label="Sample roles">
          {CHIP_ROWS.flat().map((id, i) => (
            <li key={id} className={cn("min-w-0", i > 1 && "max-sm:hidden")}>
              <RoleChip job={byId(id)} faded={i === 0} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
