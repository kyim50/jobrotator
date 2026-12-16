import { ArrowUp, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { LOCATIONS } from "@/data/jobs";
import { LogoMark } from "./Logo";

const COLUMNS = [
  {
    title: "Explore",
    links: [
      { href: "/jobs", label: "Jobs" },
      { href: "/#employers", label: "For Employers" },
      { href: "/#about", label: "About" },
      { href: "/#contact", label: "Contact" },
    ],
  },
  {
    title: "Candidates",
    links: [
      { href: "/jobs", label: "Browse roles" },
      { href: "/jobs?remote=1", label: "Remote roles" },
      { href: "/jobs?tool=quiz", label: "Work style quiz" },
      { href: "/jobs?tool=cv", label: "CV builder" },
      { href: "/jobs?saved=1", label: "Saved jobs" },
    ],
  },
  {
    title: "Employers",
    links: [
      { href: "/#employers-form", label: "Request talent" },
      { href: "/#employers", label: "Our services" },
      { href: "/jobs?type=Contract", label: "Contract staffing" },
      { href: "/#contact", label: "Talk to us" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="px-3 pb-3 sm:px-4 sm:pb-4">
      <div className="relative isolate mx-auto w-full max-w-[1400px] overflow-hidden rounded-[1.75rem] bg-surface sm:rounded-[2.25rem]">
        <div
          aria-hidden
          className="dot-field inset-0 -z-10 [mask-image:radial-gradient(ellipse_55%_60%_at_100%_0%,#000_5%,transparent_70%)]"
        />
        <div className="grid grid-cols-1 gap-12 px-6 pt-12 sm:px-10 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
          {/* Closing call to action */}
          <div>
            <p className="inline-flex rounded-full border border-line-strong px-3 py-1 text-[12px] font-medium">
              Your next move
            </p>
            <h2 className="mt-5 max-w-md font-display text-[clamp(2rem,4vw,3.25rem)] leading-[1.02] font-medium tracking-[-0.04em] text-balance">
              Ready for what comes next?
            </h2>
            <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-ink-soft">
              Whether you are looking for work or looking for people, we are here to make the
              connection.
            </p>
            <div className="mt-7 flex flex-wrap gap-2.5">
              <Button href="/jobs">
                Find a Job
                <ArrowUpRight aria-hidden className="size-4" />
              </Button>
              <Button href="/#employers" variant="outline">
                Hire talent
                <ArrowUpRight aria-hidden className="size-4" />
              </Button>
            </div>
          </div>

          {/* Link columns */}
          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {COLUMNS.map((col) => (
              <div key={col.title}>
                <h3 className="text-[13px] font-medium text-mute">{col.title}</h3>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-[15px] font-medium text-ink decoration-1 underline-offset-4 hover:underline"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        {/* Locations: quiet text links, each opens the board filtered to that city */}
        <div className="mx-6 mt-12 flex flex-col gap-2 border-t border-line-strong/70 pt-6 text-[13px] sm:mx-10 sm:flex-row sm:items-baseline sm:gap-4">
          <p className="shrink-0 font-medium text-mute">Browse by location</p>
          <ul className="flex flex-wrap gap-x-4 text-ink-soft">
            {LOCATIONS.map((loc) => (
              <li key={loc}>
                <Link
                  href={`/jobs?location=${encodeURIComponent(loc)}`}
                  className="inline-block py-1.5 decoration-1 underline-offset-4 transition-colors hover:text-ink hover:underline"
                >
                  {loc}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* The tagline, looping slowly across the card like a rotation. */}
        <div aria-hidden className="mt-10 overflow-hidden py-2 select-none [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)] sm:mt-14">
          <div className="flex w-max animate-marquee hover:[animation-play-state:paused]">
            {[0, 1].map((half) => (
              <div key={half} className="flex shrink-0">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="flex items-center gap-[0.35em] pr-[0.35em] font-display text-[clamp(2.75rem,7vw,6.5rem)] leading-[1.1] font-medium tracking-[-0.05em] whitespace-nowrap"
                  >
                    <span>Connecting Talent with</span>
                    {/* Drawn with CSS content: purely decorative, so it is not read or contrast-checked as text. */}
                    <span className="text-accent before:content-['Opportunity']" />
                    <LogoMark className="size-[0.62em] shrink-0 animate-spin-slow text-accent" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="mx-6 mt-8 flex flex-col gap-3 border-t border-line-strong/70 py-5 text-[13px] text-ink-soft sm:mx-10 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; 2026 Job Rotator. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <p>Designed and developed by Kimani McLeish</p>
            <a
              href="#main"
              className="inline-flex items-center gap-1.5 font-medium text-ink decoration-1 underline-offset-4 hover:underline"
            >
              Back to top
              <ArrowUp aria-hidden className="size-3.5" />
            </a>
          </div>
        </div>

      </div>
    </footer>
  );
}
