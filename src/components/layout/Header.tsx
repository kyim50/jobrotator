"use client";

import { ArrowUpRight, Bookmark, CircleUserRound, Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/dialog";
import { cn } from "@/lib/format";
import { useSavedJobs } from "@/lib/hooks";
import { usePlatform } from "@/lib/platform/store";
import { Logo } from "./Logo";
import { NAV_LINKS } from "./nav";

export function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  // At the top of the page the header is light with the full logo; once the
  // page scrolls it turns royal blue and the logo folds down to the mark.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      setScrolled(window.scrollY > 48);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);
  const { saved } = useSavedJobs();
  const session = usePlatform()?.session ?? null;
  const account = session
    ? {
        href:
          session.role === "member"
            ? "/account"
            : session.role === "employer"
              ? "/hire"
              : "/admin",
        label: "My dashboard",
      }
    : { href: "/signin", label: "Sign in" };

  return (
    <header
      className={cn(
        "sticky top-0 z-40 transition-[background-color,box-shadow] duration-300",
        scrolled ? "bg-ink shadow-pop" : "bg-paper/90 backdrop-blur-md",
      )}
    >
      <a
        href="#main"
        className="absolute top-2 left-4 z-50 -translate-y-20 rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper focus:translate-y-0"
      >
        Skip to content
      </a>
      <div className="mx-auto grid h-[72px] w-full max-w-[1320px] grid-cols-[1fr_auto] items-center gap-4 px-5 xl:gap-6 sm:px-8 lg:grid-cols-[1fr_auto_1fr]">
        <Logo intro collapsed={scrolled} tone={scrolled ? "paper" : "ink"} />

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
                      "group relative block rounded-lg px-2.5 py-2 text-sm font-medium whitespace-nowrap transition-colors duration-200 xl:px-3.5",
                      scrolled
                        ? active
                          ? "text-paper"
                          : "text-paper/75 hover:text-paper"
                        : active
                          ? "text-ink"
                          : "text-fg/75 hover:text-fg",
                    )}
                  >
                    {link.label}
                    {/* A short royal blue bar marks the current page. */}
                    <span
                      aria-hidden
                      className={cn(
                        "absolute inset-x-2.5 -bottom-0.5 xl:inset-x-3.5 h-0.5 origin-center rounded-full transition-[transform,background-color] duration-300",
                        scrolled ? "bg-paper" : "bg-ink",
                        active
                          ? "scale-x-100"
                          : cn(
                              "scale-x-0 group-hover:scale-x-100",
                              scrolled ? "bg-paper/50" : "bg-fg/40",
                            ),
                      )}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center justify-end gap-2">
          {/* Saving is for jobs, so the saved list only shows on the job board. */}
          {pathname.startsWith("/jobs") && (
            <Link
              href="/jobs?saved=1"
              aria-label={
                saved.size ? `Saved jobs (${saved.size})` : "Saved jobs"
              }
              className={cn(
                "relative grid size-10 place-items-center rounded-full border transition-colors",
                scrolled
                  ? "border-paper/30 text-paper hover:border-paper"
                  : "border-line text-fg hover:border-ink",
              )}
            >
              <Bookmark
                aria-hidden
                className={cn("size-4", saved.size > 0 && "fill-current")}
              />
              {saved.size > 0 && (
                <span
                  key={saved.size}
                  aria-hidden
                  className="absolute -top-1 -right-1 grid h-5 min-w-5 animate-pop place-items-center rounded-full bg-accent px-1 text-xs font-semibold text-fg tabular-nums"
                >
                  {saved.size}
                </span>
              )}
            </Link>
          )}
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            className={cn(
              "inline-flex h-10 items-center gap-2 rounded-xl border px-4 text-sm font-medium transition-colors lg:hidden",
              scrolled
                ? "border-paper/30 text-paper hover:border-paper"
                : "border-line text-fg hover:border-ink",
            )}
          >
            Menu
            <Menu aria-hidden className="size-4" />
          </button>
          {session ? (
            <Link
              href={account.href}
              aria-current={pathname === account.href ? "page" : undefined}
              className={cn(
                "hidden h-10 items-center gap-1.5 rounded-xl px-4 text-sm font-medium whitespace-nowrap transition-colors sm:inline-flex",
                scrolled
                  ? "bg-paper text-ink hover:bg-tint"
                  : "bg-ink text-paper hover:bg-ink-3",
              )}
            >
              <CircleUserRound aria-hidden className="size-4" />
              {account.label}
            </Link>
          ) : (
            <>
              <Link
                href="/signin"
                aria-current={pathname === "/signin" ? "page" : undefined}
                className={cn(
                  "hidden h-10 items-center rounded-xl px-3 text-sm font-medium whitespace-nowrap transition-colors sm:inline-flex",
                  scrolled
                    ? "text-paper hover:bg-paper/10"
                    : "text-fg hover:bg-surface",
                )}
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                aria-current={pathname === "/signup" ? "page" : undefined}
                className={cn(
                  "hidden h-10 items-center gap-1.5 rounded-xl px-4 text-sm font-medium whitespace-nowrap transition-colors sm:inline-flex",
                  scrolled
                    ? "bg-paper text-ink hover:bg-tint"
                    : "bg-ink text-paper hover:bg-ink-3",
                )}
              >
                Join free
                <ArrowUpRight aria-hidden className="size-3.5" />
              </Link>
            </>
          )}
        </div>
      </div>

      <Sheet
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        title="Menu"
        side="right"
      >
        <nav
          aria-label="Mobile"
          className="flex h-full flex-col justify-between gap-8 p-5"
        >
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
            {[
              { href: account.href, label: account.label, tag: "Account" },

              { href: "/hire", label: "Post an opening", tag: "Employers" },
            ].map((item) => (
              <li key={item.href} className="border-b border-line">
                <Link
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-between gap-3 py-4 font-display text-2xl font-medium tracking-[-0.03em]"
                >
                  {item.label}
                  <span className="shrink-0 rounded-full bg-surface px-2.5 py-0.5 font-sans text-xs font-medium text-ink-soft">
                    {item.tag}
                  </span>
                </Link>
              </li>
            ))}
            {[
              { href: "/jobs?tool=quiz", label: "Work style quiz" },
              { href: "/jobs?tool=cv", label: "CV builder" },
            ].map((tool) => (
              <li key={tool.href} className="border-b border-line">
                <Link
                  href={tool.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-between py-4 font-display text-2xl font-medium tracking-[-0.03em]"
                >
                  {tool.label}
                  <span className="rounded-full bg-accent-soft px-2.5 py-0.5 font-sans text-xs font-medium text-fg">
                    Tool
                  </span>
                </Link>
              </li>
            ))}
            <li className="border-b border-line">
              <Link
                href="/jobs?saved=1"
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-between py-4 font-display text-2xl font-medium tracking-[-0.03em]"
              >
                Saved jobs
                <span className="rounded-full bg-surface px-2.5 py-0.5 font-sans text-sm text-ink-soft tabular-nums">
                  {saved.size}
                </span>
              </Link>
            </li>
          </ul>
          <Button
            href={session ? account.href : "/signup"}
            size="lg"
            onClick={() => setMenuOpen(false)}
            className="w-full"
          >
            {session ? "My dashboard" : "Join free"}
            <ArrowUpRight aria-hidden className="size-4" />
          </Button>
        </nav>
      </Sheet>
    </header>
  );
}
