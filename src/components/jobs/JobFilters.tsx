"use client";

import { Bookmark, Search, Wifi, X } from "lucide-react";
import { useRef, useState } from "react";
import { Select } from "@/components/ui/fields";
import { CATEGORIES, JOB_TYPES, LOCATIONS } from "@/data/jobs";
import { cn } from "@/lib/format";
import type { JobQuery, useJobQuery } from "@/lib/useJobQuery";

type Props = {
  query: JobQuery;
  update: ReturnType<typeof useJobQuery>["update"];
  savedCount: number;
};

const toOptions = (all: string, values: readonly string[]) => [
  { value: "", label: all },
  ...values.map((v) => ({ value: v, label: v })),
];

function Toggle({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "inline-flex h-12 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-medium transition-colors",
        pressed
          ? "border-ink bg-ink text-paper"
          : "border-line bg-paper text-ink-soft hover:border-line-strong hover:text-ink",
      )}
    >
      {children}
    </button>
  );
}

export function JobFilters({ query, update, savedCount }: Props) {
  const [text, setText] = useState(query.q);
  const [syncedQ, setSyncedQ] = useState(query.q);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Keep the box in step when the URL changes elsewhere (clear filters, back button).
  if (query.q !== syncedQ) {
    setSyncedQ(query.q);
    setText(query.q);
  }

  function onSearch(value: string) {
    setText(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => update({ q: value.trim() }), 300);
  }

  function clearSearch() {
    clearTimeout(timer.current);
    setText("");
    update({ q: null });
  }

  return (
    <div role="search" aria-label="Filter jobs" className="flex flex-col gap-3">
      <div className="relative">
        <label htmlFor="job-search" className="sr-only">
          Search by title, company or keyword
        </label>
        <Search aria-hidden className="pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2 text-ink-soft" />
        <input
          id="job-search"
          type="search"
          value={text}
          onChange={(e) => onSearch(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              clearTimeout(timer.current);
              update({ q: text.trim() });
            }
          }}
          placeholder="Title, company or keyword"
          className="h-14 w-full rounded-full border border-line bg-paper pr-14 pl-13 text-base font-medium text-ink placeholder:text-ink-soft transition-[border-color,box-shadow] hover:border-line-strong focus-visible:border-ink focus-visible:ring-4 focus-visible:ring-ink/10 focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {text && (
          <button
            type="button"
            onClick={clearSearch}
            aria-label="Clear search"
            className="absolute top-1/2 right-3 grid size-9 -translate-y-1/2 place-items-center rounded-full text-ink-soft hover:bg-paper hover:text-ink"
          >
            <X aria-hidden className="size-4" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-[repeat(3,minmax(0,1fr))_auto_auto_minmax(0,0.9fr)]">
        <Select
          label="Category"
          hideLabel
          value={query.category}
          onChange={(e) => update({ category: e.target.value })}
          options={toOptions("All categories", CATEGORIES)}
        />
        <Select
          label="Location"
          hideLabel
          value={query.location}
          onChange={(e) => update({ location: e.target.value })}
          options={toOptions("All locations", LOCATIONS)}
        />
        <Select
          label="Job type"
          hideLabel
          value={query.type}
          onChange={(e) => update({ type: e.target.value })}
          options={toOptions("All job types", JOB_TYPES)}
        />
        <Toggle pressed={query.remote} onClick={() => update({ remote: !query.remote })}>
          <Wifi aria-hidden className="size-4" />
          Remote only
        </Toggle>
        <Toggle pressed={query.saved} onClick={() => update({ saved: !query.saved })}>
          <Bookmark aria-hidden className={cn("size-4", query.saved && "fill-current")} />
          Saved
          <span className={cn("rounded-full px-1.5 text-xs tabular-nums", query.saved ? "bg-white/20" : "bg-surface")}>{savedCount}</span>
        </Toggle>
        <Select
          label="Sort by"
          hideLabel
          value={query.sort}
          onChange={(e) => update({ sort: e.target.value })}
          options={[
            { value: "newest", label: "Newest first" },
            { value: "salary", label: "Highest pay" },
          ]}
        />
      </div>
    </div>
  );
}
