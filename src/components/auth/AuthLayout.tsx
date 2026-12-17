import { Check } from "lucide-react";
import type { ReactNode } from "react";
import { LogoMark } from "@/components/layout/Logo";

/**
 * Split layout for sign in and sign up: the form on the left, a royal blue
 * panel on the right that says what Job Rotator does.
 */
export function AuthLayout({
  children,
  panelTitle = "Multiple talents. Multiple opportunities.",
  points = [
    "See your exact place in line for every opening",
    "Offers come in order: no favourites, no waiting by the phone",
    "Cover, temporary and permanent work across Ontario",
  ],
}: {
  children: ReactNode;
  panelTitle?: string;
  points?: string[];
}) {
  return (
    <div className="mx-auto grid w-full max-w-[1320px] grid-cols-1 gap-6 px-5 pt-6 pb-12 sm:px-8 sm:pt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)] lg:gap-10">
      <div className="flex animate-rise flex-col justify-center py-4 lg:py-10">
        <div className="mx-auto w-full max-w-md">{children}</div>
      </div>
      <aside
        aria-hidden
        className="on-ink relative hidden overflow-hidden rounded-[2rem] bg-ink p-10 text-paper lg:flex lg:flex-col lg:justify-between [animation-delay:80ms] animate-rise"
      >
        <div className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full border-[28px] border-white/[0.06]" />
        <div className="pointer-events-none absolute -bottom-32 -left-16 size-72 rounded-full border-[22px] border-white/[0.05]" />
        <span className="relative grid size-14 place-items-center rounded-2xl bg-white/10">
          <LogoMark spin className="size-8 text-accent" />
        </span>
        <div className="relative mt-16">
          <p className="max-w-md font-display text-[clamp(2rem,3.2vw,3rem)] leading-[1.02] font-medium tracking-[-0.045em]">
            {panelTitle}
          </p>
          <ul className="mt-8 flex flex-col gap-3.5">
            {points.map((p) => (
              <li key={p} className="flex items-start gap-3 text-white/85">
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-accent text-fg">
                  <Check className="size-3.5" strokeWidth={3} />
                </span>
                {p}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative mt-12 rounded-[1.25rem] bg-white/[0.08] p-4 backdrop-blur">
          <div className="flex items-center justify-between gap-3 text-[14px]">
            <span className="font-medium">Line Cook (vacation cover)</span>
            <span className="rounded-full bg-accent px-2.5 py-0.5 font-medium text-fg">Your turn</span>
          </div>
          <div className="mt-3 flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <span
                key={n}
                className={
                  n === 1
                    ? "grid size-9 place-items-center rounded-full bg-paper text-[14px] font-semibold text-ink"
                    : "grid size-9 place-items-center rounded-full border border-white/25 text-[14px] text-white/70"
                }
              >
                {n}
              </span>
            ))}
            <span className="ml-1 text-[14px] text-white/70">in line</span>
          </div>
        </div>
      </aside>
    </div>
  );
}

export function AuthHeading({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return (
    <div>
      {eyebrow && <p className="text-[15px] font-medium text-ink">{eyebrow}</p>}
      <h1 className="mt-1 font-display text-[clamp(2.2rem,5vw,3rem)] leading-[1] font-medium tracking-[-0.045em]">{title}</h1>
      {children && <p className="mt-3 text-ink-soft">{children}</p>}
    </div>
  );
}
