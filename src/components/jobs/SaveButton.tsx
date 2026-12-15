"use client";

import { Bookmark } from "lucide-react";
import { cn } from "@/lib/format";

export function SaveButton({
  saved,
  onToggle,
  title,
  withLabel = false,
  className,
}: {
  saved: boolean;
  onToggle: () => void;
  title: string;
  withLabel?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={saved}
      aria-label={withLabel ? undefined : `Save ${title}`}
      className={cn(
        "inline-flex shrink-0 items-center justify-center gap-2 rounded-full border font-semibold transition-[background-color,border-color,color,transform] duration-200 active:scale-[0.94]",
        withLabel ? "h-11 px-5 text-[15px]" : "size-10",
        saved
          ? "border-marigold-deep/40 bg-marigold-tint text-ink"
          : "border-line bg-surface text-ink-soft hover:border-ink hover:text-ink",
        className,
      )}
    >
      <Bookmark aria-hidden className={cn("size-4", saved && "fill-current")} />
      {withLabel && (saved ? "Saved" : "Save")}
    </button>
  );
}
