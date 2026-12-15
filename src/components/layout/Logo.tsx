import Link from "next/link";
import { cn } from "@/lib/format";

/**
 * The rotation mark: two arcs chasing each other around a loop. One arc is
 * solid and one is softened, so the mark reads as motion in a single colour.
 */
export function LogoMark({ className, spin = false }: { className?: string; spin?: boolean }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden className={className}>
      <g
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn(spin && "origin-center animate-spin-slow")}
      >
        <path d="M6.15 14.26A10 10 0 0 1 25.85 14.26" strokeWidth="4" />
        <path d="M22.9 13.4 26.3 17.2 29.1 12.9" strokeWidth="3" />
        <g opacity="0.42">
          <path d="M25.85 17.74A10 10 0 0 1 6.15 17.74" strokeWidth="4" />
          <path d="M9.1 18.6 5.7 14.8 2.9 19.1" strokeWidth="3" />
        </g>
      </g>
    </svg>
  );
}

export function Logo({
  tone = "ink",
  className,
  intro = false,
}: {
  tone?: "ink" | "paper";
  className?: string;
  /** Turn the mark once when the page loads. */
  intro?: boolean;
}) {
  return (
    <Link
      href="/"
      aria-label="Job Rotator home"
      className={cn(
        "group inline-flex items-center gap-2 rounded-lg",
        tone === "ink" ? "text-ink" : "text-paper",
        className,
      )}
    >
      <span className={cn("inline-flex", intro && "animate-spin-once")}>
        <LogoMark className="size-7 transition-transform duration-500 ease-out group-hover:rotate-180" />
      </span>
      <span className="font-display text-[1.2rem] leading-none font-medium tracking-[-0.03em]">
        Job Rotator
      </span>
    </Link>
  );
}
