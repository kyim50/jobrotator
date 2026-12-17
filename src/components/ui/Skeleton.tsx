import { cn } from "@/lib/format";

/** A shimmering placeholder block. Decorative: hidden from screen readers. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("skeleton rounded-2xl", className)} />;
}
