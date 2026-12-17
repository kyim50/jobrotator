import Image, { type StaticImageData } from "next/image";
import type { ReactNode } from "react";
import builder from "@/assets/collage-builder.jpg";
import forklift from "@/assets/collage-forklift.jpg";
import graduate from "@/assets/collage-graduate.jpg";
import nurse from "@/assets/collage-nurse.jpg";
import senior from "@/assets/collage-senior.jpg";
import volunteer from "@/assets/collage-volunteer.jpg";
import { LogoMark } from "@/components/layout/Logo";

type Tile = { src: StaticImageData; alt: string; tag: string };

const COLUMNS: Tile[][] = [
  [
    { src: builder, alt: "A construction worker in a yellow hard hat", tag: "Construction" },
    { src: senior, alt: "A smiling senior woman holding a folder", tag: "Administrative" },
  ],
  [
    { src: graduate, alt: "A graduate in a cap and gown", tag: "New graduate" },
    { src: forklift, alt: "A warehouse worker on a forklift", tag: "Warehouse" },
  ],
  [
    { src: nurse, alt: "A nurse in blue scrubs", tag: "Healthcare" },
    { src: volunteer, alt: "A volunteer handing out food", tag: "Volunteer" },
  ],
];

/**
 * Split layout for sign in and sign up: the form on the left, and on the
 * right a royal blue panel with a collage of the people Job Rotator is for.
 * It fills the screen height so the page never ends in empty space.
 */
export function AuthLayout({
  children,
  panelTitle = "Multiple talents. Multiple opportunities.",
  panelBody = "Every skill you have, matched to every opening that fits.",
}: {
  children: ReactNode;
  panelTitle?: string;
  panelBody?: string;
}) {
  return (
    <div className="mx-auto grid w-full max-w-[1320px] grid-cols-1 gap-6 px-5 pt-6 pb-10 sm:px-8 sm:pt-8 lg:min-h-[calc(100dvh-7rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-10">
      <div className="flex animate-rise flex-col justify-center py-4 lg:py-8">
        <div className="mx-auto w-full max-w-md">{children}</div>
      </div>

      <aside className="on-ink relative hidden animate-rise flex-col overflow-hidden rounded-[2rem] bg-ink text-paper [animation-delay:80ms] lg:flex">
        <div className="relative z-10 p-9 pb-6">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-xl bg-white/10">
              <LogoMark spin className="size-6 text-accent" />
            </span>
            <span className="font-display text-lg font-medium tracking-[-0.03em]">Job Rotator</span>
          </div>
          <p className="mt-7 max-w-md font-display text-[clamp(1.9rem,2.8vw,2.6rem)] leading-[1.02] font-medium tracking-[-0.045em]">
            {panelTitle}
          </p>
          <p className="mt-3 max-w-sm text-white/75">{panelBody}</p>
        </div>

        {/* The collage: a tidy bento of the people the platform serves. */}
        <div className="grid min-h-[20rem] flex-1 grid-cols-3 gap-3 px-6">
          {COLUMNS.map((col, c) => (
            <div key={c} className="flex min-h-0 flex-col gap-3">
              {col.map((t, i) => (
                <figure
                  key={t.tag}
                  className={`group relative min-h-0 overflow-hidden rounded-[1.25rem] ${
                    (c === 1 ? i === 0 : i === 1) ? "flex-[1.35]" : "flex-1"
                  }`}
                >
                  <Image
                    src={t.src}
                    alt={t.alt}
                    placeholder="blur"
                    sizes="220px"
                    className="absolute inset-0 size-full object-cover object-[50%_30%] transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/45 to-transparent" />
                  <figcaption className="absolute bottom-2.5 left-3 text-[13px] font-medium text-white">
                    {t.tag}
                  </figcaption>
                </figure>
              ))}
            </div>
          ))}
        </div>

        <div aria-hidden className="m-6 mt-4 flex items-center gap-4 rounded-[1.25rem] bg-white/10 p-4 ring-1 ring-white/15">
          <div className="flex -space-x-2">
            {[1, 2, 3, 4].map((n) => (
              <span
                key={n}
                className={
                  n === 1
                    ? "z-10 grid size-9 place-items-center rounded-full bg-accent text-[14px] font-semibold text-fg ring-2 ring-ink"
                    : "grid size-9 place-items-center rounded-full bg-white/15 text-[14px] text-white/80 ring-2 ring-ink"
                }
              >
                {n}
              </span>
            ))}
          </div>
          <p className="min-w-0 text-[15px] leading-snug">
            <span className="block font-medium">Offered in order, never by favourites</span>
            <span className="block text-white/70">Number 1 says yes or passes, then it moves to 2.</span>
          </p>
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
