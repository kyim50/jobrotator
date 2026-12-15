import { ArrowUpRight, MapPin } from "lucide-react";
import Link from "next/link";
import { ViewTransition } from "react";
import { CategoryIcon } from "@/components/jobs/CategoryIcon";
import { Button } from "@/components/ui/Button";
import { Container, SectionHeading } from "@/components/ui/SectionHeading";
import { FEATURED_JOB_IDS, jobs, type Job } from "@/data/jobs";
import { formatSalary } from "@/lib/format";

const featured = FEATURED_JOB_IDS.map((id) => jobs.find((j) => j.id === id)).filter(
  (j): j is Job => Boolean(j),
);

export function FeaturedRoles() {
  return (
    <section aria-labelledby="featured-title" className="pb-24 sm:pb-32">
      <Container>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading id="featured-title" eyebrow="Featured roles" title="Roles worth a closer look." />
          <Button href="/jobs" variant="outline" className="self-start sm:self-auto">
            See all jobs
            <ArrowUpRight aria-hidden className="size-4" />
          </Button>
        </div>

        <ul className="mt-12 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((job) => (
            <li key={job.id} className="reveal">
              <Link
                href={`/jobs?id=${job.id}`}
                className="group flex h-full min-h-72 flex-col rounded-[1.5rem] bg-surface p-5 transition-colors duration-300 hover:bg-tint"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-full border border-line-strong px-3 py-1 text-[12px] font-medium">{job.type}</span>
                  <span className="grid size-9 place-items-center rounded-full bg-paper">
                    <CategoryIcon category={job.category} className="size-4" />
                  </span>
                </div>
                <ViewTransition name={`job-title-${job.id}`} share="morph" default="none">
                  <h3 className="mt-auto pt-10 font-display text-[1.45rem] leading-[1.1] font-medium tracking-[-0.035em] text-balance">
                    {job.title}
                  </h3>
                </ViewTransition>
                <p className="mt-1 text-sm text-ink-soft">{job.company}</p>
                <div className="mt-5 flex items-end justify-between gap-3 border-t border-line-strong/60 pt-4">
                  <p className="text-[13px] leading-relaxed text-ink-soft">
                    <span className="inline-flex items-center gap-1">
                      <MapPin aria-hidden className="size-3.5" />
                      {job.location}
                    </span>
                    {job.salary && <span className="block font-medium text-ink">{formatSalary(job.salary)}</span>}
                  </p>
                  <span
                    aria-hidden
                    className="grid size-9 shrink-0 place-items-center rounded-full border border-ink/25 transition-[background-color,color,transform] duration-300 group-hover:rotate-45 group-hover:bg-ink group-hover:text-paper"
                  >
                    <ArrowUpRight className="size-4" />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
