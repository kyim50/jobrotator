"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CATEGORIES, JOB_TYPES, LOCATIONS, annualSalary, type Job } from "@/data/jobs";

export type SortKey = "newest" | "salary";

export type JobQuery = {
  q: string;
  category: string;
  location: string;
  type: string;
  remote: boolean;
  saved: boolean;
  sort: SortKey;
  id: string | null;
};

// "tool" opens a career tool on the board; it is not a filter, so it is not in JobQuery.
type Patch = Partial<Record<keyof JobQuery | "tool", string | boolean | null>>;

function oneOf(value: string | null, allowed: readonly string[]) {
  return value && allowed.includes(value) ? value : "";
}

/** Job board state, stored in the URL so every view is a shareable link. */
export function useJobQuery() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const query: JobQuery = {
    q: params.get("q")?.trim() ?? "",
    category: oneOf(params.get("category"), CATEGORIES),
    location: oneOf(params.get("location"), LOCATIONS),
    type: oneOf(params.get("type"), JOB_TYPES),
    remote: params.get("remote") === "1",
    saved: params.get("saved") === "1",
    sort: params.get("sort") === "salary" ? "salary" : "newest",
    id: params.get("id"),
  };

  function href(patch: Patch) {
    const next = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(patch)) {
      if (value === true) next.set(key, "1");
      else if (!value || (key === "sort" && value === "newest")) next.delete(key);
      else next.set(key, value);
    }
    const qs = next.toString();
    return qs ? `${pathname}?${qs}` : pathname;
  }

  function update(patch: Patch) {
    router.replace(href(patch), { scroll: false });
  }

  function clearFilters() {
    router.replace(query.id ? `${pathname}?id=${encodeURIComponent(query.id)}` : pathname, {
      scroll: false,
    });
  }

  const hasFilters = Boolean(
    query.q || query.category || query.location || query.type || query.remote || query.saved,
  );

  return { query, href, update, clearFilters, hasFilters };
}

export function filterJobs(all: Job[], query: JobQuery, saved: Set<string>) {
  const words = query.q.toLowerCase().split(/\s+/).filter(Boolean);
  const result = all.filter((job) => {
    if (query.category && job.category !== query.category) return false;
    if (query.location && job.location !== query.location) return false;
    if (query.type && job.type !== query.type) return false;
    if (query.remote && job.workplace !== "Remote") return false;
    if (query.saved && !saved.has(job.id)) return false;
    if (words.length) {
      const haystack = [job.title, job.company, job.category, job.summary, ...job.requirements]
        .join(" ")
        .toLowerCase();
      if (!words.every((w) => haystack.includes(w))) return false;
    }
    return true;
  });
  return result.sort((a, b) =>
    query.sort === "salary"
      ? annualSalary(b) - annualSalary(a)
      : b.posted.localeCompare(a.posted),
  );
}
