"use client";

import { Eye, EyeOff } from "lucide-react";
import { useId, useState, type InputHTMLAttributes } from "react";
import { Field } from "@/components/ui/fields";
import { cn } from "@/lib/format";

/** A password field with a show and hide button. */
export function PasswordInput({
  label = "Password",
  error,
  hint,
  className,
  ...props
}: { label?: string; error?: string; hint?: string } & Omit<InputHTMLAttributes<HTMLInputElement>, "type">) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  return (
    <Field id={id} label={label} error={error} hint={hint} className={className}>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          className={cn(
            "h-12 w-full rounded-xl border bg-paper pr-12 pl-4 text-base text-fg transition-[border-color,box-shadow] duration-150 placeholder:text-mute hover:border-line-strong focus-visible:border-ink focus-visible:ring-4 focus-visible:ring-ink/10 focus-visible:outline-none",
            error ? "border-danger" : "border-line",
          )}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="absolute top-1/2 right-1.5 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-ink-soft transition-colors hover:bg-surface hover:text-fg"
        >
          {visible ? <EyeOff aria-hidden className="size-4" /> : <Eye aria-hidden className="size-4" />}
        </button>
      </div>
    </Field>
  );
}
