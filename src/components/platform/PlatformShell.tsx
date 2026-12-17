"use client";

import { FlaskConical, LogIn, RotateCcw } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/SectionHeading";
import { DEMO_EMPLOYER_ID, DEMO_MEMBER_ID } from "@/lib/platform/seed";
import { platform, usePlatform } from "@/lib/platform/store";
import type { PlatformState, Role } from "@/lib/platform/types";

const ROLE_COPY: Record<Role, { title: string; body: string; demo: string }> = {
  member: {
    title: "Sign in to your profile",
    body: "See your place in line, answer offers and keep your skills up to date.",
    demo: "Continue as Alex, a sample member",
  },
  employer: {
    title: "Sign in to hire",
    body: "Post openings, request cover and watch the rotation fill your roles.",
    demo: "Continue as Lumen & Pine, a sample employer",
  },
  admin: {
    title: "Admin sign in",
    body: "Run the platform: every opening, member and employer in one place.",
    demo: "Continue as the Job Rotator admin",
  },
};

export function demoSession(role: Role) {
  return role === "member"
    ? ({ role, memberId: DEMO_MEMBER_ID } as const)
    : role === "employer"
      ? ({ role, employerId: DEMO_EMPLOYER_ID } as const)
      : ({ role } as const);
}

/** Keeps offers moving while a dashboard is open: expired offers pass to the next person. */
export function useRotationClock() {
  useEffect(() => {
    platform.tick();
    const id = window.setInterval(() => platform.tick(), 60_000);
    return () => window.clearInterval(id);
  }, []);
}

/**
 * Wraps a signed-in area. Shows a skeleton until the browser store is read,
 * a sign-in card if the visitor is not signed in with the right role, and
 * the demo notice above everything.
 */
export function PlatformShell({
  role,
  children,
  signedOut,
}: {
  role: Role;
  children: (state: PlatformState) => ReactNode;
  /** Shown instead of the default sign-in card, such as a registration form. */
  signedOut?: ReactNode;
}) {
  const state = usePlatform();
  useRotationClock();

  return (
    <Container className="pt-6 pb-20 sm:pt-10">
      <DemoNotice />
      {!state ? (
        <div aria-hidden className="mt-8 flex flex-col gap-4">
          <div className="h-12 w-2/3 animate-pulse rounded-2xl bg-line/60" />
          <div className="grid gap-3 sm:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-28 animate-pulse rounded-[1.25rem] bg-line/40" />
            ))}
          </div>
          <div className="h-80 animate-pulse rounded-[1.5rem] bg-line/40" />
        </div>
      ) : state.session?.role === role ? (
        children(state)
      ) : (
        (signedOut ?? <SignInCard role={role} />)
      )}
    </Container>
  );
}

export function SignInCard({ role }: { role: Role }) {
  const copy = ROLE_COPY[role];
  return (
    <div className="mx-auto mt-10 max-w-lg rounded-[1.75rem] border border-line bg-paper p-7 text-center sm:p-10">
      <span className="mx-auto grid size-14 place-items-center rounded-full bg-ink text-paper">
        <LogIn aria-hidden className="size-6" />
      </span>
      <h1 className="mt-6 font-display text-3xl font-medium tracking-[-0.04em]">{copy.title}</h1>
      <p className="mt-3 text-ink-soft">{copy.body}</p>
      <Button size="lg" className="mt-7 h-auto min-h-12 w-full py-3 text-center whitespace-normal!" onClick={() => platform.signIn(demoSession(role))}>
        {copy.demo}
      </Button>
      <p className="mt-4 text-[14px] text-mute">
        Real accounts with email sign-in arrive with the backend.
      </p>
    </div>
  );
}

function DemoNotice() {
  return (
    <div className="flex flex-col gap-2 rounded-2xl bg-accent-soft px-4 py-3 text-[14px] text-ink sm:flex-row sm:items-center sm:justify-between">
      <p className="flex items-start gap-2">
        <FlaskConical aria-hidden className="mt-0.5 size-4 shrink-0 text-accent-deep" />
        <span>
          <strong className="font-semibold">Demo.</strong> Sample people and companies. Everything you do is
          saved in this browser only.
        </span>
      </p>
      <button
        type="button"
        onClick={() => {
          if (window.confirm("Reset the demo? Your changes in this browser will be cleared.")) platform.resetDemo();
        }}
        className="inline-flex items-center gap-1.5 self-start rounded-full px-2 py-1 font-medium text-accent-deep underline-offset-4 hover:underline sm:self-auto"
      >
        <RotateCcw aria-hidden className="size-3.5" />
        Reset demo
      </button>
    </div>
  );
}
