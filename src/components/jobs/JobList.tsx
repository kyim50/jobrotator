"use client";

import { MapPin } from "lucide-react";
import Link from "next/link";
import type { Job } from "@/data/jobs";
import { cn, formatDate, formatSalary } from "@/lib/format";
import { CategoryIcon } from "./CategoryIcon";
import { SaveButton } from "./SaveButton";

type Props = {
  jobs: Job[];
  selectedId: string | null;
  saved: Set<string>;
  onToggleSave: (id: string) => void;
  hrefFor: (id: string) => string;
};

export function JobList({ jobs, selectedId, saved, onToggleSave, hrefFor }: Props) {
  return (
    <ul className="flex flex-col gap-3" aria-label="Job results">
      {jobs.map((job) => {
        const selected = job.id === selectedId;
        return (
          <li key={job.id} className="relative">
            <Link
              href={hrefFor(job.id)}
              replace
              scroll={false}
              aria-current={selected ? "true" : undefined}
              className={cn(
                "flex gap-4 rounded-[1.4rem] border bg-surface p-5 pr-16 transition-[border-color,box-shadow,background-color] duration-200",
                selected
                  ? "border-ink shadow-[0_18px_40px_-28px_rgb(13_19_48/0.5)]"
                  : "border-line hover:border-line-strong",
              )}
            >
              <span
                className={cn(
                  "grid size-11 shrink-0 place-items-center rounded-2xl transition-colors",
                  selected ? "bg-ink text-marigold" : "bg-marigold-tint text-ink",
                )}
              >
                <CategoryIcon category={job.category} className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-lg leading-snug font-semibold tracking-tight">
                  {job.title}
                </span>
                <span className="mt-0.5 block text-sm text-ink-soft">{job.company}</span>
                <span className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] text-ink-soft">
                  <span className="inline-flex items-center gap-1">
                    <MapPin aria-hidden className="size-3.5 text-mute" />
                    {job.location}
                  </span>
                  <span className="rounded-full bg-paper px-2 py-0.5 font-semibold text-ink">{job.type}</span>
                  {job.salary && <span className="font-semibold text-ink">{formatSalary(job.salary)}</span>}
                </span>
                <span className="mt-2 block text-xs text-mute">Posted {formatDate(job.posted)}</span>
              </span>
            </Link>
            <SaveButton
              saved={saved.has(job.id)}
              onToggle={() => onToggleSave(job.id)}
              title={job.title}
              className="absolute top-4 right-4"
            />
          </li>
        );
      })}
    </ul>
  );
}
