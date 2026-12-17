import { ArrowUp, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { LOCATIONS } from "@/data/jobs";
import { LogoMark } from "./Logo";

const COLUMNS = [
  {
    title: "Explore",
    links: [
      { href: "/jobs", label: "Job board" },
      { href: "/#about", label: "About us" },
      { href: "/#contact", label: "Contact" },
      { href: "/signin", label: "Sign in" },
    ],
  },
  {
    title: "Candidates",
    links: [
      { href: "/join", label: "Create your profile" },
      { href: "/jobs?remote=1", label: "Remote roles" },
      { href: "/jobs?tool=quiz", label: "Work style quiz" },
      { href: "/jobs?tool=cv", label: "CV builder" },
    ],
  },
  {
    title: "Employers",
    links: [
      { href: "/hire", label: "Post an opening" },
      { href: "/#employers-form", label: "Request talent" },
      { href: "/#employers", label: "Our services" },
      { href: "/sponsors", label: "Sponsor or advertise" },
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
              <Button href="/join">
                Create your profile
                <ArrowUpRight aria-hidden className="size-4" />
              </Button>
              <Button href="/register" variant="outline">
                Post an opening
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

        <div className="mx-6 mt-10 flex flex-col gap-4 border-t border-line-strong/70 py-6 text-[14px] text-ink-soft sm:mx-10 lg:flex-row lg:items-center lg:justify-between">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="inline-flex items-center gap-2 font-display text-[15px] font-medium tracking-[-0.02em] text-ink">
              <LogoMark className="size-5" />
              Job Rotator
            </span>
            <span className="text-mute">Multiple talents. Multiple opportunities.</span>
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <p>&copy; 2026 Job Rotator</p>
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
