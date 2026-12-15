"use client";

import { ArrowUpRight, Menu } from "lucide-react";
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
    <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/85 backdrop-blur-md">
      <a
        href="#main"
        className="absolute top-2 left-4 z-50 -translate-y-20 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-paper focus:translate-y-0"
      >
        Skip to content
      </a>
      <div className="mx-auto flex h-[72px] w-full max-w-[1240px] items-center justify-between gap-6 px-5 sm:px-8">
        <Logo />

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-1 rounded-full border border-line bg-surface/80 p-1">
            {NAV_LINKS.map((link) => {
              const active = link.href === pathname;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "block rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                      active ? "bg-paper text-ink" : "text-ink-soft hover:text-ink",
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <Button href="/jobs" size="md">
              Find a Job
              <ArrowUpRight aria-hidden className="size-4" />
            </Button>
          </div>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-line-strong bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:border-ink md:hidden"
          >
            Menu
            <Menu aria-hidden className="size-4" />
          </button>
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
                  className="flex items-center justify-between py-4 font-display text-2xl font-semibold tracking-tight"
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
