"use client";

import { useMemo, useState } from "react";
import { Sheet } from "@/components/ui/dialog";
import { jobs, type Job } from "@/data/jobs";
import { useMediaQuery, useSavedJobs } from "@/lib/hooks";
import { filterJobs, useJobQuery } from "@/lib/useJobQuery";
import { ApplyModal } from "./ApplyModal";
import { EmptyState } from "./EmptyState";
import { JobDetail } from "./JobDetail";
import { JobFilters } from "./JobFilters";
import { JobList } from "./JobList";

export function JobBoard() {
  const { query, href, update, clearFilters, hasFilters } = useJobQuery();
  const { saved, toggle } = useSavedJobs();
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const [applyJob, setApplyJob] = useState<Job | null>(null);

  const results = useMemo(() => filterJobs(jobs, query, saved), [query, saved]);
  const linked = query.id ? (jobs.find((j) => j.id === query.id) ?? null) : null;
  // On desktop the detail pane always shows something: the linked job, else the first result.
  const selected = linked ?? (isDesktop ? (results[0] ?? null) : null);

  const detail = (job: Job) => (
    <JobDetail
      job={job}
      saved={saved.has(job.id)}
      onToggleSave={() => toggle(job.id)}
      onApply={() => setApplyJob(job)}
    />
  );

  return (
    <>
      <JobFilters query={query} update={update} savedCount={saved.size} />

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="text-sm font-semibold text-ink-soft">
          {results.length} {results.length === 1 ? "role" : "roles"}
          {query.saved ? " saved" : " found"}
        </p>
        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="text-sm font-semibold text-marigold-deep underline-offset-4 hover:underline"
          >
            Clear filters
          </button>
        )}
      </div>

      {results.length === 0 ? (
        <EmptyState savedView={query.saved} onClear={clearFilters} />
      ) : (
        <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:items-start">
          <JobList
            jobs={results}
            selectedId={isDesktop ? (selected?.id ?? null) : null}
            saved={saved}
            onToggleSave={toggle}
            hrefFor={(id) => href({ id })}
          />
          {isDesktop && selected && (
            <aside
              aria-label="Job details"
              className="sticky top-24 max-h-[calc(100dvh-7.5rem)] overflow-y-auto overscroll-contain rounded-[var(--radius-card)] border border-line bg-surface"
            >
              {detail(selected)}
            </aside>
          )}
        </div>
      )}

      {!isDesktop && (
        <Sheet
          open={Boolean(linked)}
          onClose={() => update({ id: null })}
          title={linked ? linked.title : "Job details"}
          hideTitle
        >
          {linked && detail(linked)}
        </Sheet>
      )}

      <ApplyModal job={applyJob} onClose={() => setApplyJob(null)} />
    </>
  );
}
