"use client";

import { ArrowRight, Briefcase, CircleAlert, LoaderCircle, ShieldCheck, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/fields";
import { issues, signInSchema } from "@/lib/platform/schemas";
import { ADMIN_EMAIL, DEMO_PASSWORD } from "@/lib/platform/seed";
import { platform } from "@/lib/platform/store";
import type { Role } from "@/lib/platform/types";
import { AuthHeading } from "./AuthLayout";
import { PasswordInput } from "./PasswordInput";

export const ROLE_HOME: Record<Role, string> = { member: "/account", employer: "/hire", admin: "/admin" };

const SAMPLES = [
  { icon: UserRound, label: "Member", who: "Alex Morgan", email: "alex@example.com" },
  { icon: Briefcase, label: "Employer", who: "Lumen & Pine Hotels", email: "dana@example.com" },
  { icon: ShieldCheck, label: "Admin", who: "Job Rotator team", email: ADMIN_EMAIL },
];

/** Only same-site paths are followed after sign in. */
function safeNext(next: string | null) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : null;
}

export function SignInForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState("");
  const [busy, setBusy] = useState(false);
  const [forgot, setForgot] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setFailure("");
    const parsed = signInSchema.safeParse({ email: email.trim(), password });
    if (!parsed.success) return setErrors(issues(parsed.error));
    setErrors({});
    setBusy(true);
    const result = await platform.signInWithPassword(parsed.data.email, parsed.data.password);
    if (!result.ok) {
      setBusy(false);
      setFailure(result.error);
      return;
    }
    router.push(safeNext(params.get("next")) ?? ROLE_HOME[result.role]);
  }

  return (
    <div>
      <AuthHeading eyebrow="Welcome back" title="Sign in">
        One sign in for members, employers and the Job Rotator team.
      </AuthHeading>

      <form noValidate onSubmit={submit} className="mt-8 flex flex-col gap-4">
        {failure && (
          <p role="alert" className="flex items-start gap-2 rounded-xl bg-[#fdecea] px-3.5 py-3 text-sm font-medium text-danger">
            <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
            {failure}
          </p>
        )}
        <Input label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
        <PasswordInput autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} />
        <div className="-mt-1 flex justify-end">
          <button
            type="button"
            onClick={() => setForgot((v) => !v)}
            aria-expanded={forgot}
            className="text-[15px] font-medium text-ink underline-offset-4 hover:underline"
          >
            Forgot your password?
          </button>
        </div>
        {forgot && (
          <p className="animate-rise rounded-xl bg-surface px-4 py-3 text-[15px] text-ink-soft">
            Password reset emails arrive with the backend. For now, contact the Job Rotator team and we will
            help you get back in.
          </p>
        )}
        <Button type="submit" size="lg" className="mt-2 w-full" disabled={busy}>
          {busy ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : null}
          {busy ? "Signing in" : "Sign in"}
          {!busy && <ArrowRight aria-hidden className="size-4" />}
        </Button>
      </form>

      <p className="mt-6 text-center text-ink-soft">
        New to Job Rotator?{" "}
        <Link href="/signup" className="font-medium text-ink underline underline-offset-4">
          Create an account
        </Link>
      </p>

      <div className="mt-8 rounded-[0.875rem] border border-dashed border-line-strong p-4">
        <p className="text-[14px] font-medium text-fg">Trying the demo?</p>
        <p className="text-[14px] text-mute">Tap a sample account to fill it in. The password is {DEMO_PASSWORD}.</p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-3">
          {SAMPLES.map((s) => (
            <li key={s.email}>
              <button
                type="button"
                onClick={() => {
                  setEmail(s.email);
                  setPassword(DEMO_PASSWORD);
                  setErrors({});
                  setFailure("");
                }}
                className="flex w-full items-center gap-2.5 rounded-xl bg-surface px-3 py-2.5 text-left transition-colors hover:bg-tint"
              >
                <s.icon aria-hidden className="size-4 shrink-0 text-ink" />
                <span className="min-w-0">
                  <span className="block text-[14px] font-medium text-fg">{s.label}</span>
                  <span className="block truncate text-[12px] text-mute">{s.who}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
