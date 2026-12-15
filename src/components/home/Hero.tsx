import { ArrowDown, ArrowUpRight, MapPin, Search } from "lucide-react";
import Form from "next/form";
import { Button } from "@/components/ui/Button";
import { Container, Eyebrow } from "@/components/ui/SectionHeading";
import { LOCATIONS } from "@/data/jobs";
import { HeroStage } from "./HeroStage";

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden pt-14 sm:pt-20">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-48 left-1/2 h-[34rem] w-[64rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(242_165_65/0.28),transparent)]"
      />
      <Container className="relative flex flex-col items-center text-center">
        <div className="animate-rise">
          <Eyebrow>Recruitment and workforce rotation</Eyebrow>
        </div>
        <h1
          id="hero-title"
          className="mt-6 max-w-5xl animate-rise font-display text-[clamp(2.75rem,8vw,6.25rem)] leading-[0.94] font-semibold tracking-[-0.04em] text-balance [animation-delay:80ms]"
        >
          Connecting Talent with{" "}
          <span className="relative inline-block whitespace-nowrap">
            Opportunity.
            <svg
              aria-hidden
              viewBox="0 0 300 18"
              preserveAspectRatio="none"
              className="absolute -bottom-1 left-0 h-[0.16em] w-[96%] text-marigold sm:-bottom-2"
            >
              <path
                d="M3 12C60 4 140 2 297 8"
                stroke="currentColor"
                strokeWidth="7"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
          </span>
        </h1>
        <p className="mt-7 max-w-xl animate-rise text-lg leading-relaxed text-pretty text-ink-soft [animation-delay:160ms] sm:text-xl">
          Find work that fits your life, or find the people who will move your business forward.
        </p>
        <div className="mt-9 flex animate-rise flex-wrap justify-center gap-3 [animation-delay:240ms]">
          <Button href="/jobs" size="lg">
            I&apos;m looking for work
            <ArrowUpRight aria-hidden className="size-4" />
          </Button>
          <Button href="#employers" size="lg" variant="outline">
            I&apos;m hiring
            <ArrowDown aria-hidden className="size-4" />
          </Button>
        </div>

        <HeroSearch />
      </Container>

      <Container className="mt-14 sm:mt-16">
        <HeroStage />
      </Container>
    </section>
  );
}

function HeroSearch() {
  return (
    <Form
      action="/jobs"
      role="search"
      aria-label="Search jobs"
      className="relative z-10 mt-12 grid w-full max-w-3xl animate-rise gap-2 rounded-[1.75rem] border border-line bg-surface p-2 text-left shadow-[0_24px_60px_-28px_rgb(13_19_48/0.35)] [animation-delay:320ms] sm:grid-cols-[1.3fr_1fr_auto]"
    >
      <label className="group flex items-center gap-3 rounded-[1.25rem] px-4 py-2.5 transition-colors focus-within:bg-paper hover:bg-paper">
        <Search aria-hidden className="size-5 shrink-0 text-ink-soft" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-xs font-semibold text-mute">Search</span>
          <input
            name="q"
            type="search"
            placeholder="Job title or keyword"
            className="w-full bg-transparent text-[15px] font-semibold text-ink placeholder:font-medium placeholder:text-ink-soft focus:outline-none"
          />
        </span>
      </label>
      <label className="group relative flex items-center gap-3 rounded-[1.25rem] px-4 py-2.5 transition-colors focus-within:bg-paper hover:bg-paper sm:border-l sm:border-line">
        <MapPin aria-hidden className="size-5 shrink-0 text-ink-soft" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-xs font-semibold text-mute">Location</span>
          <select
            name="location"
            defaultValue=""
            className="w-full cursor-pointer appearance-none bg-transparent text-[15px] font-semibold text-ink focus:outline-none"
          >
            <option value="">Anywhere in Ontario</option>
            {LOCATIONS.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </span>
      </label>
      <button
        type="submit"
        className="inline-flex h-14 items-center justify-center gap-2 rounded-[1.25rem] bg-ink px-6 font-semibold text-paper transition-[background-color,transform] hover:bg-ink-3 active:scale-[0.97] sm:h-auto sm:w-16 sm:px-0"
      >
        <Search aria-hidden className="size-5" />
        <span className="sm:sr-only">Search jobs</span>
      </button>
    </Form>
  );
}
