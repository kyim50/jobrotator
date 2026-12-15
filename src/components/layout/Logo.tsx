import Link from "next/link";
import { cn } from "@/lib/format";

/**
 * The rotation mark: two arcs chasing each other around a loop, one solid and
 * one softened, tilted so the gaps read as motion.
 */
export function LogoMark({ className, spin = false }: { className?: string; spin?: boolean }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden className={className}>
      <g className={cn("origin-center", spin && "animate-spin-slow")}>
        <g transform="rotate(-30 16 16)" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round">
        <path d="M6.6 12.58A10 10 0 0 1 25.4 12.58" />
        <path d="M25.4 19.42A10 10 0 0 1 6.6 19.42" />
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
