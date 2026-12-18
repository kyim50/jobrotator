import { ArrowUp, ArrowUpRight, Mail, MapPin, MessageSquare, Phone } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { LOCATIONS } from "@/data/jobs";
import { CONTACT } from "@/lib/site";
import { LogoMark } from "./Logo";

const COLUMNS = [
  {
    title: "Explore",
    links: [
      { href: "/jobs", label: "Job board" },
      { href: "/pricing", label: "Pricing" },
      { href: "/entrepreneurs", label: "Start a business" },
      { href: "/faq", label: "Questions and answers" },
      { href: "/#about", label: "About us" },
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
      <div className="relative isolate mx-auto w-full max-w-[1400px] overflow-hidden rounded-[1.125rem] bg-surface sm:rounded-[1rem]">
        <div
          aria-hidden
          className="dot-field inset-0 -z-10 [mask-image:radial-gradient(ellipse_55%_60%_at_100%_0%,#000_5%,transparent_70%)]"
        />
        <div className="grid grid-cols-1 gap-12 px-6 pt-12 sm:px-10 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
          {/* Closing call to action */}
          <div>
            <p className="inline-flex rounded-full border border-line-strong px-3 py-1 text-xs font-medium">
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
            <FooterContact />
          </div>

          {/* Link columns */}
          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {COLUMNS.map((col) => (
              <div key={col.title}>
                <h3 className="text-sm font-medium text-mute">{col.title}</h3>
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
        <div className="mx-6 mt-12 flex flex-col gap-2 border-t border-line-strong/70 pt-6 text-sm sm:mx-10 sm:flex-row sm:items-baseline sm:gap-4">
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

        <div className="mx-6 mt-10 flex flex-col gap-4 border-t border-line-strong/70 py-6 text-sm text-ink-soft sm:mx-10 lg:flex-row lg:items-center lg:justify-between">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="inline-flex items-center gap-2 font-display text-sm font-medium tracking-[-0.02em] text-ink">
              <LogoMark className="size-5" />
              Job Rotator
            </span>
            <span className="text-mute">Sub in, sub out. Where everyone gets a turn.</span>
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <p>&copy; 2026 Job Rotator</p>
            <Link href="/privacy" className="decoration-1 underline-offset-4 hover:text-fg hover:underline">
              Privacy
            </Link>
            <Link href="/terms" className="decoration-1 underline-offset-4 hover:text-fg hover:underline">
              Terms
            </Link>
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

/** Contact details from src/lib/site.ts. Empty values are not shown; the message link always is. */
function FooterContact() {
  const socials = Object.entries(CONTACT.social).filter(([, url]) => url);
  const label: Record<string, string> = { instagram: "Instagram", linkedin: "LinkedIn", facebook: "Facebook" };
  return (
    <ul className="mt-8 flex flex-col gap-2.5 text-sm text-ink-soft">
      {CONTACT.email && (
        <li>
          <a href={`mailto:${CONTACT.email}`} className="inline-flex items-center gap-2 hover:text-fg hover:underline underline-offset-4">
            <Mail aria-hidden className="size-4 text-ink" />
            {CONTACT.email}
          </a>
        </li>
      )}
      {CONTACT.phone && (
        <li>
          <a href={`tel:${CONTACT.phone.replace(/[^+\d]/g, "")}`} className="inline-flex items-center gap-2 hover:text-fg hover:underline underline-offset-4">
            <Phone aria-hidden className="size-4 text-ink" />
            {CONTACT.phone}
          </a>
        </li>
      )}
      {CONTACT.city && (
        <li className="inline-flex items-center gap-2">
          <MapPin aria-hidden className="size-4 text-ink" />
          {CONTACT.city}
        </li>
      )}
      <li>
        <Link href="/#contact" className="inline-flex items-center gap-2 hover:text-fg hover:underline underline-offset-4">
          <MessageSquare aria-hidden className="size-4 text-ink" />
          Send us a message
        </Link>
      </li>
      {socials.length > 0 && (
        <li className="flex flex-wrap gap-x-4 gap-y-1 pt-1">
          {socials.map(([key, url]) => (
            <a key={key} href={url} target="_blank" rel="noreferrer" className="font-medium text-ink hover:underline underline-offset-4">
              {label[key]}
            </a>
          ))}
        </li>
      )}
    </ul>
  );
}
