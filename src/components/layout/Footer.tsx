import Link from "next/link";
import { Logo } from "./Logo";
import { NAV_LINKS } from "./nav";

export function Footer() {
  return (
    <footer className="on-ink -mt-10 bg-ink pt-24 text-paper">
      <div className="mx-auto w-full max-w-[1240px] px-5 sm:px-8">
        <div className="flex flex-col gap-10 border-b border-white/10 pb-12 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <Logo tone="paper" />
            <p className="mt-4 text-[15px] leading-relaxed text-white/70">
              Connecting Talent with Opportunity.
            </p>
          </div>
          <nav aria-label="Footer">
            <ul className="grid grid-cols-2 gap-x-12 gap-y-3 sm:grid-cols-4 sm:gap-x-10">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[15px] font-medium text-white/80 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Decorative wordmark, drawn with CSS content so it is not read as text. */}
        <div
          aria-hidden
          className="pointer-events-none overflow-hidden pt-8 font-display text-[clamp(3.5rem,15vw,13.5rem)] leading-[0.8] font-semibold tracking-[-0.03em]er whitespace-nowrap text-ink-2 select-none before:content-['Job_Rotator']"
        />

        <div className="flex flex-col gap-2 border-t border-white/10 py-6 text-sm text-white/65 sm:flex-row sm:justify-between">
          <p>&copy; 2026 Job Rotator. All rights reserved.</p>
          <p>Designed and developed by Kimani McLeish</p>
        </div>
      </div>
    </footer>
  );
}
