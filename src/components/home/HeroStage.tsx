import { ArrowDownRight, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import interview from "@/assets/interview.jpg";
import { HeroChips } from "./HeroChips";
import { RotationDial } from "./RotationDial";

/**
 * The large card under the hero. Desktop: the photo beside the rotation dial.
 * Phones and tablets: the photo with rotating role chips over it.
 */
export function HeroStage() {
  return (
    <div className="grid animate-rise grid-cols-1 gap-3 [animation-delay:300ms] lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
    <div className="relative isolate flex min-h-[430px] flex-col overflow-hidden rounded-[1.75rem] bg-taupe text-paper sm:min-h-[520px] sm:rounded-[2rem] lg:min-h-[600px]">
      <div className="absolute inset-0 -z-10 animate-hero-zoom [animation-delay:300ms]">
        <Image
          src={interview}
          alt="A smiling recruiter in a yellow blouse sits at a table with a laptop, interviewing a candidate"
          fill
          priority
          placeholder="blur"
          sizes="(min-width: 1024px) 680px, 100vw"
          className="object-cover object-[44%_30%] sm:object-[62%_30%] lg:object-[52%_30%]"
        />
      </div>
      {/* Shade the left and bottom so the text and chips stay readable over the photo. */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,rgb(28_25_22/0.8)_0%,rgb(28_25_22/0.35)_55%,transparent_75%)] lg:hidden"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 max-lg:hidden bg-[linear-gradient(90deg,rgb(28_25_22/0.62)_0%,rgb(28_25_22/0.18)_42%,transparent_62%),linear-gradient(0deg,rgb(28_25_22/0.42)_0%,transparent_38%)]"
      />

      <div className="flex items-start justify-between gap-3 p-4 sm:p-6">
        <Link
          href="/jobs"
          className="inline-flex items-center gap-2.5 rounded-full bg-white/90 py-1.5 pr-3 pl-1.5 text-[13px] font-medium text-ink backdrop-blur-md transition-colors hover:bg-white"
        >
          <span className="orbit-ring rounded-full border border-line-strong px-2.5 py-0.5 text-[11px] text-ink-soft">
            Now hiring
          </span>
          Browse roles
          <ChevronRight aria-hidden className="size-4" />
        </Link>
        <Link
          href="/jobs"
          className="hidden items-center gap-1.5 rounded-full bg-black/25 px-4 py-2 text-[13px] font-medium text-white backdrop-blur-md transition-colors hover:bg-black/40 sm:inline-flex lg:hidden"
        >
          Find yours
          <ArrowDownRight aria-hidden className="size-4" />
        </Link>
      </div>

      <div className="mt-auto grid gap-6 p-5 sm:p-8">
        {/* On phones the page headline sits right above, so the card is photo and roles only. */}
        <div className="hidden max-w-md sm:block">
          <p className="inline-flex rounded-full border border-white/45 px-3 py-1 text-[11px] font-medium text-white">
            Job opportunities
          </p>
          <h2 className="mt-4 font-display text-[clamp(1.75rem,3.2vw,2.6rem)] leading-[1.05] font-normal tracking-[-0.035em] text-balance text-white">
            The right role starts with the right conversation.
          </h2>
          <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-white/85">
            Job Rotator matches people with work that fits their skills and schedule, so you can
            focus on what comes next.
          </p>
        </div>

        <div className="lg:hidden">
          <HeroChips />
        </div>
      </div>
    </div>

    {/* Desktop: the rotation dial */}
    <div className="relative hidden overflow-hidden rounded-[2rem] bg-ink lg:block">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -bottom-32 size-96 rounded-full bg-[radial-gradient(closest-side,rgb(233_180_60/0.22),transparent)]"
      />
      <RotationDial />
    </div>
    </div>
  );
}
