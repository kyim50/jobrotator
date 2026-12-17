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
      { href: "/join", label: "Create your profile" },
      { href: "/signin", label: "Sign in" },
    ],
  },
  {
    title: "Employers",
    links: [
      { href: "/hire", label: "Post an opening" },
      { href: "/#employers-form", label: "Request talent" },
      { href: "/#employers", label: "Our services" },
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
            <p className="inline-flex rounded-full border border-line-strong px-3 py-1 text-[13px] font-medium">
              Your next move
            </p>
            <h2 className="mt-5 max-w-md font-display text-[clamp(2rem,4vw,3.25rem)] leading-[1.02] font-medium tracking-[-0.04em] text-balance">
              Ready for what comes next?
            </h2>
            <p className="mt-4 max-w-sm text-base leading-relaxed text-ink-soft">
              Whether you are looking for work or looking for people, we are here to make the
              connection.
            </p>
            <div className="mt-7 flex flex-wrap gap-2.5">
              <Button href="/jobs">
                Find a Job
                <ArrowUpRight aria-hidden className="size-4" />
              </Button>
              <Button href="/hire" variant="outline">
                Hire talent
                <ArrowUpRight aria-hidden className="size-4" />
              </Button>
            </div>
          </div>

          {/* Link columns */}
          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {COLUMNS.map((col) => (
              <div key={col.title}>
                <h3 className="text-[14px] font-medium text-mute">{col.title}</h3>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-base font-medium text-fg decoration-1 underline-offset-4 hover:underline"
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
        <div className="mx-6 mt-12 flex flex-col gap-2 border-t border-line-strong/70 pt-6 text-[14px] sm:mx-10 sm:flex-row sm:items-baseline sm:gap-4">
          <p className="shrink-0 font-medium text-mute">Browse by location</p>
          <ul className="flex flex-wrap gap-x-4 text-ink-soft">
            {LOCATIONS.map((loc) => (
              <li key={loc}>
                <Link
                  href={`/jobs?location=${encodeURIComponent(loc)}`}
                  className="inline-block py-1.5 decoration-1 underline-offset-4 transition-colors hover:text-fg hover:underline"
                >
                  {loc}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Brand band: the mark, the promise and a way in for each audience. */}
        <div className="on-ink relative mx-3 mt-10 overflow-hidden rounded-[1.5rem] bg-ink px-6 py-6 text-paper sm:mx-4 sm:mt-12 sm:px-8">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-16 -right-10 size-56 rounded-full border-[18px] border-white/[0.06]"
          />
          <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white/10">
                <LogoMark spin className="size-8 text-accent" />
              </span>
              <div>
                <p className="font-display text-[clamp(1.35rem,2.4vw,1.85rem)] leading-tight font-medium tracking-[-0.035em]">
                  Multiple talents. Multiple opportunities.
                </p>
                <p className="mt-0.5 text-[15px] text-white/75">Connecting talent with opportunity, one rotation at a time.</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button href="/join" variant="light" size="sm">
                Create your profile
              </Button>
              <Button href="/hire" variant="outline-light" size="sm">
                Post an opening
              </Button>
            </div>
          </div>
        </div>

        <div className="mx-6 mt-2 flex flex-col gap-3 py-5 text-[14px] text-ink-soft sm:mx-10 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; 2026 Job Rotator. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <p>Designed and developed by Kimani McLeish</p>
            <a
              href="#main"
              className="inline-flex items-center gap-1.5 font-medium text-fg decoration-1 underline-offset-4 hover:underline"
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
