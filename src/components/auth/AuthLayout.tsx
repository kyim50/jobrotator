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

        {/* The collage: three slowly drifting columns of the people the platform serves. */}
        <div className="relative min-h-[24rem] flex-1">
          <div className="absolute inset-x-6 top-0 grid grid-cols-3 gap-3 [mask-image:linear-gradient(to_bottom,#000_55%,transparent)]">
            {COLUMNS.map((col, c) => (
              <div
                key={c}
                className="flex flex-col gap-3 animate-drift"
                style={{ marginTop: `${[2.5, 0, 4][c]}rem`, animationDelay: `${-c * 2.2}s` }}
              >
                {col.map((t) => (
                  <figure key={t.tag} className="relative overflow-hidden rounded-[1.25rem] ring-1 ring-white/15">
                    <Image
                      src={t.src}
                      alt={t.alt}
                      placeholder="blur"
                      sizes="200px"
                      className="aspect-[3/4] w-full object-cover"
                    />
                    <figcaption className="absolute bottom-2 left-2 rounded-full bg-white/90 px-2.5 py-0.5 text-[12px] font-medium text-fg backdrop-blur">
                      {t.tag}
                    </figcaption>
                  </figure>
                ))}
              </div>
            ))}
          </div>

          <div aria-hidden className="absolute inset-x-8 bottom-8 rounded-[1.25rem] bg-white/95 p-4 text-fg shadow-[0_24px_60px_-20px_rgb(0_0_0/0.5)] backdrop-blur">
            <div className="flex items-center justify-between gap-3 text-[14px]">
              <span className="font-medium">Line Cook (vacation cover)</span>
              <span className="rounded-full bg-accent px-2.5 py-0.5 font-medium">Your turn</span>
            </div>
            <div className="mt-3 flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <span
                  key={n}
                  className={
                    n === 1
                      ? "grid size-8 place-items-center rounded-full bg-ink text-[13px] font-semibold text-paper"
                      : "grid size-8 place-items-center rounded-full border border-line-strong text-[13px] text-ink-soft"
                  }
                >
                  {n}
                </span>
              ))}
              <span className="ml-1 text-[14px] text-ink-soft">in line, offered in order</span>
            </div>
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
