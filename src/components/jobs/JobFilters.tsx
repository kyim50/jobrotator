"use client";

import { Bookmark, Clock, MapPin, Search, SlidersHorizontal, Wifi, X } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/dialog";
import { Select } from "@/components/ui/fields";
import { CATEGORIES, JOB_TYPES, LOCATIONS } from "@/data/jobs";
import { cn } from "@/lib/format";
import { NicheStrip } from "./NicheStrip";
import type { JobQuery, useJobQuery } from "@/lib/useJobQuery";

type Props = {
  query: JobQuery;
  update: ReturnType<typeof useJobQuery>["update"];
  savedCount: number;
  resultCount: number;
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
          : "border-line bg-paper text-ink-soft hover:border-line-strong hover:text-fg",
      )}
    >
      {children}
    </button>
  );
}

function InlineSelect({ icon, caption, children }: { icon: React.ReactNode; caption: string; children: React.ReactNode }) {
  return (
    <div className="hidden items-center gap-3 rounded-[1.3rem] px-4 py-2 transition-colors hover:bg-surface lg:flex lg:border-l lg:border-line lg:rounded-l-none">
      <span className="text-ink">{icon}</span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span aria-hidden className="text-[12px] font-medium text-mute">
          {caption}
        </span>
        {children}
      </span>
    </div>
  );
}

export function SmallToggle({
  pressed,
  onClick,
  label,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "inline-flex h-10 items-center gap-1.5 rounded-full border px-3.5 text-[14px] font-medium whitespace-nowrap transition-colors",
        pressed ? "border-ink bg-ink text-paper" : "border-line bg-paper text-fg hover:border-ink",
      )}
    >
      {children}
      {label}
    </button>
  );
}

export function JobFilters({ query, update, savedCount, resultCount }: Props) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const activeFilters = [query.category, query.location, query.type, query.remote, query.saved].filter(Boolean).length;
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
    <div
      role="search"
      aria-label="Filter jobs"
      className="rounded-[1.75rem] border border-line bg-paper p-2 shadow-[0_24px_60px_-40px_rgb(20_26_46/0.35)]"
    >
      {/* Search, with location and job type inline on desktop. */}
      <div className="grid gap-1 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,0.8fr)_minmax(0,0.8fr)] lg:items-center">
        <div className="relative">
          <label htmlFor="job-search" className="sr-only">
            Search by title, company or keyword
          </label>
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2 text-ink" />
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
            placeholder="Job title, company or keyword"
            className="h-14 w-full rounded-[1.3rem] bg-surface pr-12 pl-13 text-base font-medium text-fg placeholder:font-normal placeholder:text-ink-soft transition-[background-color,box-shadow] hover:bg-tint focus-visible:bg-paper focus-visible:ring-2 focus-visible:ring-ink focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {text && (
            <button
              type="button"
              onClick={clearSearch}
              aria-label="Clear search"
              className="absolute top-1/2 right-3 grid size-9 -translate-y-1/2 place-items-center rounded-full text-ink-soft hover:bg-paper hover:text-fg"
            >
              <X aria-hidden className="size-4" />
            </button>
          )}
        </div>
        <InlineSelect icon={<MapPin aria-hidden className="size-4" />} caption="Location">
          <Select
            bare
            hideLabel
            label="Location"
            value={query.location}
            onChange={(e) => update({ location: e.target.value })}
            options={toOptions("Anywhere in Ontario", LOCATIONS)}
            className="text-[15px] font-medium"
          />
        </InlineSelect>
        <InlineSelect icon={<Clock aria-hidden className="size-4" />} caption="Job type">
          <Select
            bare
            hideLabel
            label="Job type"
            value={query.type}
            onChange={(e) => update({ type: e.target.value })}
            options={toOptions("Any type", JOB_TYPES)}
            className="text-[15px] font-medium"
          />
        </InlineSelect>
      </div>

      {/* Fields, then quick toggles and sort (desktop). */}
      <div className="mt-2 hidden items-center gap-3 border-t border-line px-2 pt-3 pb-1.5 lg:flex">
        <NicheStrip
          active={query.category}
          onPick={(category) => update({ category, id: null })}
          className="min-w-0 flex-1 flex-wrap"
        />
      </div>

      {/* Phones and tablets: field chips scroll, the rest lives in a sheet. */}
      <NicheStrip
        active={query.category}
        onPick={(category) => update({ category, id: null })}
        className="mt-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] lg:hidden [&::-webkit-scrollbar]:hidden"
      />
      {/* Phones and tablets: filters live in a sheet so listings start sooner. */}
      <div className="mt-1 grid grid-cols-2 gap-2 p-1 lg:hidden">
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          aria-haspopup="dialog"
          className={cn(
            "inline-flex h-12 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-medium transition-colors",
            activeFilters ? "border-ink bg-ink text-paper" : "border-line bg-paper text-fg hover:border-line-strong",
          )}
        >
          <SlidersHorizontal aria-hidden className="size-4" />
          Filters
          {activeFilters > 0 && (
            <span className="rounded-full bg-white/20 px-1.5 text-xs tabular-nums">{activeFilters}</span>
          )}
        </button>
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

      <Sheet open={sheetOpen} onClose={() => setSheetOpen(false)} title="Filters" side="panel">
        <div className="flex flex-col gap-5 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <div className="grid gap-3">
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
          </div>
          <Button size="lg" onClick={() => setSheetOpen(false)} className="w-full">
            Show {resultCount} {resultCount === 1 ? "role" : "roles"}
          </Button>
        </div>
      </Sheet>
    </div>
  );
}
