"use client";

import { ArrowRight, LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/fields";
import { LOCATIONS, type Location } from "@/data/jobs";
import { employerSchema, issues, passwordSchema } from "@/lib/platform/schemas";
import { platform } from "@/lib/platform/store";
import { AuthHeading } from "./AuthLayout";
import { PasswordInput } from "./PasswordInput";

export function EmployerSignUpForm() {
  const router = useRouter();
  const [d, setD] = useState({ name: "", contact: "", email: "", location: "" as Location | "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const parsed = employerSchema.safeParse({ ...d, email: d.email.trim(), location: d.location || undefined });
    const found = parsed.success ? {} : issues(parsed.error);
    const pw = passwordSchema.safeParse(d.password);
    if (!pw.success) found.password = pw.error.issues[0].message;
    if (parsed.success && platform.emailTaken(parsed.data.email)) found.email = "An account already uses this email. Sign in instead.";
    setErrors(found);
    if (!parsed.success || Object.keys(found).length) return;
    setBusy(true);
    await platform.registerEmployer(parsed.data, d.password);
    router.push("/hire?welcome=1");
  }

  return (
    <div>
      <AuthHeading eyebrow="For employers" title="Register your company">
        Free to register. Post your first opening straight after.
      </AuthHeading>
      <form noValidate onSubmit={submit} className="mt-8 grid gap-4">
        <Input label="Company name" autoComplete="organization" value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} error={errors.name} />
        <Input label="Your name" autoComplete="name" value={d.contact} onChange={(e) => setD({ ...d, contact: e.target.value })} error={errors.contact} />
        <Input label="Work email" type="email" autoComplete="email" value={d.email} onChange={(e) => setD({ ...d, email: e.target.value })} error={errors.email} />
        <Select
          label="Main location"
          value={d.location}
          onChange={(e) => setD({ ...d, location: e.target.value as Location })}
          error={errors.location}
          options={[{ value: "", label: "Choose a location" }, ...LOCATIONS.map((l) => ({ value: l, label: l }))]}
        />
        <PasswordInput
          label="Create a password"
          autoComplete="new-password"
          hint="At least 8 characters, with a letter and a number."
          value={d.password}
          onChange={(e) => setD({ ...d, password: e.target.value })}
          error={errors.password}
        />
        <Button type="submit" size="lg" className="mt-2 w-full" disabled={busy}>
          {busy ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : null}
          {busy ? "Creating your account" : "Register and start hiring"}
          {!busy && <ArrowRight aria-hidden className="size-4" />}
        </Button>
      </form>
      <p className="mt-4 text-center text-xs text-mute">
        By creating an account you agree to our{" "}
        <Link href="/terms" className="underline underline-offset-2 hover:text-ink">Terms</Link> and{" "}
        <Link href="/privacy" className="underline underline-offset-2 hover:text-ink">Privacy Policy</Link>.
      </p>
      <p className="mt-6 text-center text-ink-soft">
        Already registered?{" "}
        <Link href="/signin?next=/hire" className="font-medium text-ink underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </div>
  );
}
