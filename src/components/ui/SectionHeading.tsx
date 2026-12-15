import type { ReactNode } from "react";
import { cn } from "@/lib/format";

/** Small outlined pill label, as used above headings and on photo cards. */
export function Eyebrow({ children, tone = "light" }: { children: ReactNode; tone?: "light" | "dark" }) {
  return (
    <p
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[12px] font-medium",
        tone === "dark" ? "border-white/40 text-white" : "border-line-strong text-ink",
      )}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-accent" />
      {children}
    </p>
  );
}

export function SectionHeading({
  id,
  eyebrow,
  title,
  intro,
  className,
}: {
  id?: string;
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("max-w-2xl", className)}>
      {eyebrow && (
        <div className="mb-5">
          <Eyebrow>{eyebrow}</Eyebrow>
        </div>
      )}
      <h2
        id={id}
        className="font-display text-[clamp(2.1rem,4.4vw,3.5rem)] leading-[1.02] font-medium tracking-[-0.04em] text-balance"
      >
        {title}
      </h2>
      {intro && <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-pretty text-ink-soft sm:text-base">{intro}</p>}
    </div>
  );
}

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-[1320px] px-5 sm:px-8", className)}>{children}</div>;
}
