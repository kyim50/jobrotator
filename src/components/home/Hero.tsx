import { ArrowUpRight, MapPin, Search } from "lucide-react";
import Form from "next/form";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/SectionHeading";
import { LOCATIONS } from "@/data/jobs";
import { HeroStage } from "./HeroStage";

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="pt-14 sm:pt-20">
      <Container className="flex flex-col items-center text-center">
        <h1
          id="hero-title"
          aria-label="Connecting Talent with Opportunity."
          className="max-w-4xl font-display text-[clamp(2.6rem,6.6vw,5rem)] leading-[1.02] font-medium tracking-[-0.045em] text-balance"
        >
          {/* Each word rises in turn, then an accent line draws under "Opportunity." */}
          {["Connecting", "Talent", "with"].map((word, i) => (
            <span key={word} aria-hidden>
              <span className="inline-block animate-word-rise" style={{ animationDelay: `${i * 110}ms` }}>
                {word}
              </span>{" "}
            </span>
          ))}
          <span aria-hidden className="relative inline-block animate-word-rise whitespace-nowrap [animation-delay:330ms]">
            Opportunity.
            <svg
              viewBox="0 0 300 16"
              preserveAspectRatio="none"
              className="absolute -bottom-[0.12em] left-0 h-[0.14em] w-[94%] overflow-visible text-accent"
            >
              <path
                d="M3 11C70 4 160 2 297 7"
                pathLength={1}
                stroke="currentColor"
                strokeWidth="6"
                strokeLinecap="round"
                fill="none"
                strokeDasharray="1"
                className="animate-draw [animation-delay:900ms]"
              />
            </svg>
          </span>
        </h1>
        <p className="mt-6 max-w-md animate-rise text-[15px] leading-relaxed text-pretty text-ink-soft [animation-delay:80ms] sm:text-base">
          Find work that fits your life, or find the people who will move your business forward.
        </p>
        <div className="mt-8 flex animate-rise flex-wrap justify-center gap-2.5 [animation-delay:160ms]">
          <Button href="/jobs">
            I&apos;m looking for work
            <ArrowUpRight aria-hidden className="size-4" />
          </Button>
          <Button href="#employers" variant="outline">
            I&apos;m hiring
            <ArrowUpRight aria-hidden className="size-4" />
          </Button>
        </div>
        <HeroSearch />
      </Container>

      <Container className="mt-10 sm:mt-12">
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
      className="mt-8 grid w-full max-w-2xl animate-rise gap-1 rounded-[1.75rem] border border-line bg-paper p-1.5 text-left [animation-delay:240ms] sm:grid-cols-[1.3fr_1fr_auto] sm:rounded-full"
    >
      <label className="flex items-center gap-3 rounded-full px-4 py-2 transition-colors focus-within:bg-surface hover:bg-surface">
        <Search aria-hidden className="size-4 shrink-0 text-ink-soft" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-[11px] font-medium text-mute">Search</span>
          <input
            name="q"
            type="search"
            placeholder="Job title or keyword"
            className="w-full bg-transparent text-sm font-medium text-ink placeholder:text-ink-soft focus:outline-none"
          />
        </span>
      </label>
      <label className="flex items-center gap-3 rounded-full px-4 py-2 transition-colors focus-within:bg-surface hover:bg-surface">
        <MapPin aria-hidden className="size-4 shrink-0 text-ink-soft" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-[11px] font-medium text-mute">Location</span>
          <select
            name="location"
            defaultValue=""
            className="w-full cursor-pointer appearance-none bg-transparent text-sm font-medium text-ink focus:outline-none"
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
        className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-ink px-5 text-sm font-medium text-paper transition-[background-color,transform] hover:bg-ink-3 active:scale-[0.97] sm:size-12 sm:px-0"
      >
        <Search aria-hidden className="size-4" />
        <span className="sm:sr-only">Search jobs</span>
      </button>
    </Form>
  );
}
