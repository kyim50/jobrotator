"use client";

import { ArrowUpRight, Check, Link2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import type { Job } from "@/data/jobs";
import { formatDate, formatSalary } from "@/lib/format";
import { CategoryIcon } from "./CategoryIcon";
import { SaveButton } from "./SaveButton";

type Props = {
  job: Job;
  saved: boolean;
  onToggleSave: () => void;
  onApply: () => void;
};

export function JobDetail({ job, saved, onToggleSave, onApply }: Props) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const copied = copiedId === job.id;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/jobs?id=${job.id}`);
      setCopiedId(job.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Clipboard can be blocked; the URL bar already holds the same link.
    }
  }

  const facts = [
    { label: "Location", value: `${job.location} · ${job.workplace}` },
    { label: "Job type", value: job.type },
    { label: "Pay", value: formatSalary(job.salary, false) ?? "Discussed at interview" },
    { label: "Posted", value: formatDate(job.posted) },
  ];

  return (
    <article key={job.id} className="animate-rise p-6 sm:p-8" aria-labelledby={`job-title-${job.id}`}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-marigold-tint px-3 py-1 text-xs font-semibold text-ink">
          <CategoryIcon category={job.category} className="size-3.5" />
          {job.category}
        </span>
        <span className="rounded-full border border-line px-3 py-1 text-xs font-semibold text-ink-soft">
          Sample listing
        </span>
      </div>

      <h2
        id={`job-title-${job.id}`}
        className="mt-5 font-display text-[clamp(1.75rem,3vw,2.35rem)] leading-[1.08] font-semibold tracking-[-0.02em] text-balance"
      >
        {job.title}
      </h2>
      <p className="mt-1.5 text-ink-soft">{job.company}</p>

      <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line">
        {facts.map((f) => (
          <div key={f.label} className="bg-paper/60 p-4">
            <dt className="text-xs font-semibold text-mute">{f.label}</dt>
            <dd className="mt-1 text-sm font-semibold text-ink">{f.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 flex flex-wrap gap-2">
        <Button size="md" onClick={onApply} className="flex-1 sm:flex-none">
          Apply now
          <ArrowUpRight aria-hidden className="size-4" />
        </Button>
        <SaveButton saved={saved} onToggle={onToggleSave} title={job.title} withLabel />
        <button
          type="button"
          onClick={copyLink}
          className="inline-flex h-11 items-center gap-2 rounded-full border border-line bg-surface px-4 text-[15px] font-semibold text-ink-soft transition-colors hover:border-ink hover:text-ink"
        >
          {copied ? <Check aria-hidden className="size-4" /> : <Link2 aria-hidden className="size-4" />}
          <span aria-live="polite">{copied ? "Link copied" : "Copy link"}</span>
        </button>
      </div>

      <div className="mt-10 space-y-8 border-t border-line pt-8">
        <section>
          <h3 className="font-display text-lg font-semibold tracking-tight">About the role</h3>
          <p className="mt-2 leading-relaxed text-ink-soft">{job.summary}</p>
        </section>
        <DetailList title="What you will do" items={job.responsibilities} />
        <DetailList title="What you will bring" items={job.requirements} />
      </div>
    </article>
  );
}

function DetailList({ title, items }: { title: string; items: string[] }) {
  return (
    <section>
      <h3 className="font-display text-lg font-semibold tracking-tight">{title}</h3>
      <ul className="mt-3 space-y-2.5">
        {items.map((item) => (
          <li key={item} className="flex gap-3 leading-relaxed text-ink-soft">
            <span aria-hidden className="mt-[0.6rem] size-1.5 shrink-0 rounded-full bg-marigold" />
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}
