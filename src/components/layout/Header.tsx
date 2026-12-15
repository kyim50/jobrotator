"use client";

import { ArrowUpRight, Menu, Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/dialog";
import { cn } from "@/lib/format";
import { Logo } from "./Logo";
import { NAV_LINKS } from "./nav";

export function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-paper/90 backdrop-blur-md">
      <a
        href="#main"
        className="absolute top-2 left-4 z-50 -translate-y-20 rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper focus:translate-y-0"
      >
        Skip to content
      </a>
      <div className="mx-auto grid h-[72px] w-full max-w-[1320px] grid-cols-[1fr_auto] items-center gap-6 px-5 sm:px-8 lg:grid-cols-[1fr_auto_1fr]">
        <Logo intro />

        <nav aria-label="Main" className="hidden items-center gap-5 lg:flex">
          <ul className="flex items-center gap-1">
            {NAV_LINKS.map((link) => {
              const active = link.href === pathname;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "block rounded-full px-3 py-2 text-[14px] font-medium transition-colors",
                      active ? "text-ink underline decoration-1 underline-offset-[6px]" : "text-ink-soft hover:text-ink",
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <span aria-hidden className="h-5 w-px bg-line-strong" />
          <Button href="/jobs" size="sm">
            Find a Job
            <ArrowUpRight aria-hidden className="size-3.5" />
          </Button>
        </nav>

        <div className="flex items-center justify-end gap-2">
          <Link
            href="/jobs"
            aria-label="Search jobs"
            className="grid size-10 place-items-center rounded-full border border-line text-ink transition-colors hover:border-ink"
          >
            <Search aria-hidden className="size-4" />
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-line px-4 text-sm font-medium text-ink transition-colors hover:border-ink lg:hidden"
          >
            Menu
            <Menu aria-hidden className="size-4" />
          </button>
          <Link
            href="/#employers"
            className="hidden h-10 items-center gap-1.5 rounded-full border border-line px-4 text-sm font-medium text-ink transition-colors hover:border-ink lg:inline-flex"
          >
            Hire talent
            <ArrowUpRight aria-hidden className="size-3.5" />
          </Link>
        </div>
      </div>

      <Sheet open={menuOpen} onClose={() => setMenuOpen(false)} title="Menu" side="right">
        <nav aria-label="Mobile" className="flex h-full flex-col justify-between gap-8 p-5">
          <ul className="flex flex-col">
            {NAV_LINKS.map((link) => (
              <li key={link.href} className="border-b border-line">
                <Link
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={link.href === pathname ? "page" : undefined}
                  className="flex items-center justify-between py-4 font-display text-2xl font-medium tracking-[-0.03em]"
                >
                  {link.label}
                  <ArrowUpRight aria-hidden className="size-5 text-mute" />
                </Link>
              </li>
            ))}
          </ul>
          <Button href="/jobs" size="lg" onClick={() => setMenuOpen(false)} className="w-full">
            Find a Job
            <ArrowUpRight aria-hidden className="size-4" />
          </Button>
        </nav>
      </Sheet>
    </header>
  );
}
