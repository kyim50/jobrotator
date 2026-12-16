import { ArrowUpRight, MapPin, Search } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/SectionHeading";
import { LOCATIONS } from "@/data/jobs";
import { HeroBubbles } from "./HeroBubbles";
import { HeroStage } from "./HeroStage";

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative pt-12 sm:pt-16">
      {/* Faint dot grid behind the headline, fading out toward the edges. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[34rem] bg-[radial-gradient(rgb(17_17_17/0.09)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_50%_35%,#000_10%,transparent_65%)]"
      />
      <HeroBubbles />
      <Container className="relative flex flex-col items-center text-center">
        <p className="orbit-ring mb-7 inline-flex animate-rise items-center gap-2 rounded-full border border-line bg-paper px-3.5 py-1.5 text-[12px] font-medium text-ink-soft">
          Recruitment <span aria-hidden className="text-line-strong">/</span> Placement{" "}
          <span aria-hidden className="text-line-strong">/</span> Workforce rotation
        </p>
        <h1
          id="hero-title"
          aria-label="Connecting Talent with Opportunity."
          className="max-w-4xl font-display text-[clamp(2.6rem,6.6vw,5rem)] leading-[1.02] font-medium tracking-[-0.045em] text-balance"
        >
          {/* Each word rises in turn. */}
          {["Connecting", "Talent", "with"].map((word, i) => (
            <span key={word} aria-hidden>
              <span className="inline-block animate-word-rise" style={{ animationDelay: `${i * 110}ms` }}>
                {word}
              </span>{" "}
            </span>
          ))}
          <span aria-hidden className="inline-block animate-word-rise whitespace-nowrap [animation-delay:330ms]">
            Opportunity.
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
        <p className="mt-4 animate-rise text-[13px] text-ink-soft [animation-delay:320ms]">
          Not sure where to start?{" "}
          <Link
            href="/jobs?tool=quiz"
            className="inline-flex items-center gap-1 font-medium text-ink underline decoration-line-strong decoration-1 underline-offset-4 transition-colors hover:decoration-ink"
          >
            Take the 2-minute work style quiz
            <ArrowUpRight aria-hidden className="size-3.5" />
          </Link>
        </p>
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
