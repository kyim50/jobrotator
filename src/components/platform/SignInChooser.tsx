"use client";

import { ArrowUpRight, Briefcase, ShieldCheck, UserRound, type LucideIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { currentEmployer, currentMember, platform, usePlatform } from "@/lib/platform/store";
import type { Role } from "@/lib/platform/types";
import { demoSession } from "./PlatformShell";

const HOME: Record<Role, string> = { member: "/account", employer: "/hire", admin: "/admin" };

const CARDS: { role: Role; icon: LucideIcon; title: string; body: string; demo: string; alt?: { href: string; label: string } }[] = [
  {
    role: "member",
    icon: UserRound,
    title: "I am looking for work",
    body: "See your place in line, answer offers and keep your three skills up to date.",
    demo: "Sign in as Alex, a sample member",
    alt: { href: "/join", label: "New here? Create your profile" },
  },
  {
    role: "employer",
    icon: Briefcase,
    title: "I am hiring",
    body: "Post openings and request cover. The rotation offers them for you.",
    demo: "Sign in as Lumen & Pine, a sample employer",
    alt: { href: "/hire", label: "Register your company" },
  },
  {
    role: "admin",
    icon: ShieldCheck,
    title: "Job Rotator team",
    body: "Every opening, member and employer, and openings added on anyone's behalf.",
    demo: "Sign in as the admin",
  },
];

export function SignInChooser() {
  const router = useRouter();
  const state = usePlatform();
  const signedIn = state?.session;
  const who = state
    ? (currentMember(state)?.name ?? currentEmployer(state)?.name ?? (signedIn?.role === "admin" ? "the admin" : null))
    : null;

  return (
    <div className="mt-8 flex flex-col gap-6">
      {signedIn && who && (
        <div role="status" className="flex flex-col gap-3 rounded-[1.25rem] bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-ink">
            You are signed in as <strong className="font-semibold">{who}</strong>.
          </p>
          <div className="flex gap-2">
            <Button size="sm" href={HOME[signedIn.role]}>
              Go to dashboard
              <ArrowUpRight aria-hidden className="size-3.5" />
            </Button>
            <Button size="sm" variant="outline" onClick={() => platform.signOut()}>
              Sign out
            </Button>
          </div>
        </div>
      )}
      <ul className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {CARDS.map((c, i) => (
          <li
            key={c.role}
            data-spotlight={i === 0 ? "dark" : ""}
            className={
              i === 0
                ? "on-ink relative flex flex-col overflow-hidden rounded-[1.75rem] bg-ink p-7 text-paper"
                : "relative flex flex-col rounded-[1.75rem] border border-line bg-paper p-7"
            }
          >
            <span className={i === 0 ? "grid size-12 place-items-center rounded-full bg-white/15" : "grid size-12 place-items-center rounded-full bg-surface"}>
              <c.icon aria-hidden className="size-5" />
            </span>
            <h2 className="mt-6 font-display text-2xl font-medium tracking-[-0.03em]">{c.title}</h2>
            <p className={i === 0 ? "mt-2 flex-1 text-white/80" : "mt-2 flex-1 text-ink-soft"}>{c.body}</p>
            <Button
              size="lg"
              variant={i === 0 ? "light" : "primary"}
              className="mt-7 h-auto min-h-12 w-full py-3 text-center whitespace-normal!"
              onClick={() => {
                platform.signIn(demoSession(c.role));
                router.push(HOME[c.role]);
              }}
            >
              {c.demo}
            </Button>
            {c.alt && (
              <Button href={c.alt.href} variant={i === 0 ? "outline-light" : "outline"} size="lg" className="mt-2 h-auto min-h-12 w-full py-3 text-center whitespace-normal!">
                {c.alt.label}
              </Button>
            )}
          </li>
        ))}
      </ul>
      <p className="text-center text-[15px] text-mute">
        This is a demo with sample people and companies. Email sign-in and real accounts arrive with the backend.
      </p>
    </div>
  );
}
