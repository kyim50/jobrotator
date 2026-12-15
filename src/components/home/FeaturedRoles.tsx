import { ArrowUpRight, MapPin, Wallet } from "lucide-react";
import Link from "next/link";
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
          <SectionHeading
            id="featured-title"
            eyebrow="Featured roles"
            title="Roles worth a closer look."
          />
          <Button href="/jobs" variant="outline" className="self-start sm:self-auto">
            See all jobs
            <ArrowUpRight aria-hidden className="size-4" />
          </Button>
        </div>

        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((job) => (
            <li key={job.id} className="reveal">
              <Link
                href={`/jobs?id=${job.id}`}
                className="group flex h-full flex-col rounded-[var(--radius-card)] border border-line bg-surface p-6 transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-1 hover:border-line-strong hover:shadow-[0_24px_50px_-30px_rgb(13_19_48/0.4)]"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-marigold-tint px-3 py-1 text-xs font-semibold text-ink">
                    <CategoryIcon category={job.category} className="size-3.5" />
                    {job.category}
                  </span>
                  <span className="text-xs font-semibold text-mute">{job.type}</span>
                </div>
                <h3 className="mt-8 font-display text-[1.4rem] leading-tight font-semibold tracking-tight text-balance">
                  {job.title}
                </h3>
                <p className="mt-1.5 text-sm text-ink-soft">{job.company}</p>
                <div className="mt-auto flex items-end justify-between gap-3 pt-8">
                  <dl className="space-y-1.5 text-sm text-ink-soft">
                    <div className="flex items-center gap-2">
                      <dt className="sr-only">Location</dt>
                      <MapPin aria-hidden className="size-4 text-mute" />
                      <dd>{job.location}</dd>
                    </div>
                    {job.salary && (
                      <div className="flex items-center gap-2">
                        <dt className="sr-only">Pay</dt>
                        <Wallet aria-hidden className="size-4 text-mute" />
                        <dd>{formatSalary(job.salary)}</dd>
                      </div>
                    )}
                  </dl>
                  <span
                    aria-hidden
                    className="grid size-10 shrink-0 place-items-center rounded-full border border-line text-ink transition-[background-color,color,transform] duration-300 group-hover:rotate-45 group-hover:border-ink group-hover:bg-ink group-hover:text-paper"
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
