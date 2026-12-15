import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { LogoMark } from "@/components/layout/Logo";
import { CategoryIcon } from "@/components/jobs/CategoryIcon";
import { jobs, type Job } from "@/data/jobs";
import { cn } from "@/lib/format";

const ORBIT_IDS = [
  "frontend-developer-northpoint",
  "rpn-float-pool-riverbend",
  "front-desk-agent-lumen-pine",
  "site-supervisor-rotational-keystone",
  "staff-accountant-cedarline",
  "customer-support-specialist-brightdesk",
];

// Chip positions around the orbit, as percentages of the stage box.
const POSITIONS = [
  "left-[2%] top-[6%]",
  "right-[0%] top-[16%]",
  "left-[-4%] top-[42%]",
  "right-[-2%] top-[56%]",
  "left-[6%] bottom-[8%]",
  "right-[14%] bottom-[0%]",
];

const orbitJobs = ORBIT_IDS.map((id) => jobs.find((j) => j.id === id)).filter(
  (j): j is Job => Boolean(j),
);

function RoleChip({ job, className, delay }: { job: Job; className?: string; delay?: number }) {
  return (
    <Link
      href={`/jobs?id=${job.id}`}
      style={delay !== undefined ? { animationDelay: `${delay}s` } : undefined}
      className={cn(
        "flex items-center gap-3 rounded-full border border-white/12 bg-white/[0.07] py-2 pr-4 pl-2 text-left backdrop-blur-sm transition-colors hover:border-white/35 hover:bg-white/[0.12]",
        className,
      )}
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-marigold text-ink">
        <CategoryIcon category={job.category} className="size-4" />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold text-paper">{job.title}</span>
        <span className="block truncate text-xs text-white/65">
          {job.location} · {job.type}
        </span>
      </span>
    </Link>
  );
}

export function HeroStage() {
  return (
    <div className="on-ink relative overflow-hidden rounded-[2rem] bg-ink text-paper sm:rounded-[2.5rem]">
      <div
        aria-hidden
        className="absolute -right-24 -bottom-40 size-[34rem] rounded-full bg-[radial-gradient(closest-side,rgb(242_165_65/0.35),transparent)]"
      />
      <div className="relative grid grid-cols-1 gap-10 p-6 sm:p-10 lg:grid-cols-[1fr_1.15fr] lg:p-12">
        <div className="flex flex-col justify-between gap-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[13px] font-semibold text-white/85">
              <span aria-hidden className="size-1.5 rounded-full bg-marigold" />
              A look at the job board
            </p>
          </div>
          <div>
            <h2 className="max-w-md font-display text-[clamp(1.9rem,3.6vw,2.9rem)] leading-[1.04] font-semibold tracking-[-0.025em] text-balance">
              Every next step starts with the right conversation.
            </h2>
            <p className="mt-4 max-w-md leading-relaxed text-white/72">
              Tell us what you are looking for. We match you with roles that fit your skills, your
              schedule and where you want to go next.
            </p>
            <Link
              href="/jobs"
              className="group mt-7 inline-flex items-center gap-3 rounded-full bg-paper py-2 pr-2 pl-5 font-semibold text-ink transition-colors hover:bg-white"
            >
              Browse all roles
              <span className="grid size-9 place-items-center rounded-full bg-ink text-paper transition-transform duration-300 group-hover:rotate-45">
                <ArrowUpRight aria-hidden className="size-4" />
              </span>
            </Link>
          </div>
        </div>

        {/* Desktop: chips orbiting the rotation mark */}
        <div className="relative hidden min-h-[440px] lg:block">
          <div aria-hidden className="absolute inset-0 grid place-items-center">
            <div className="absolute size-[400px] rounded-full border border-white/[0.07]" />
            <div className="absolute size-[290px] rounded-full border border-dashed border-white/12" />
            <div className="absolute size-[180px] rounded-full border border-white/10 bg-white/[0.03]" />
            <LogoMark spin className="size-28 text-paper" />
          </div>
          {orbitJobs.map((job, i) => (
            <RoleChip
              key={job.id}
              job={job}
              delay={i * -1.2}
              className={cn("absolute max-w-[19.5rem] animate-drift", POSITIONS[i])}
            />
          ))}
        </div>

        {/* Mobile and tablet: a simple stack */}
        <ul className="flex flex-col gap-2.5 lg:hidden" aria-label="Sample roles">
          {orbitJobs.slice(0, 3).map((job) => (
            <li key={job.id}>
              <RoleChip job={job} className="w-full rounded-2xl" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
