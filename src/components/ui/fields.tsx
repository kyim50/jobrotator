"use client";

import { ChevronDown, CircleAlert, FileUp, FileCheck2 } from "lucide-react";
import {
  useId,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { cn } from "@/lib/format";
import { HONEYPOT_FIELD } from "@/lib/schemas";

type Tone = "light" | "dark";

type FieldProps = {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  optional?: boolean;
  tone?: Tone;
  className?: string;
  children: ReactNode;
};

export function Field({ id, label, error, hint, optional, tone = "light", className, children }: FieldProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label
        htmlFor={id}
        className={cn("text-sm font-medium", tone === "dark" ? "text-paper" : "text-ink")}
      >
        {label}
        {optional && (
          <span className={cn("font-normal", tone === "dark" ? "text-white/65" : "text-mute")}>
            {" "}
            (optional)
          </span>
        )}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className={cn("text-[13px]", tone === "dark" ? "text-white/65" : "text-mute")}>
          {hint}
        </p>
      )}
      {error && (
        <p
          id={`${id}-error`}
          className={cn(
            "flex items-start gap-1.5 text-[13px] font-medium",
            tone === "dark" ? "text-[#ffb4a8]" : "text-danger",
          )}
        >
          <CircleAlert aria-hidden className="mt-px size-3.5 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

function controlClass(tone: Tone, error?: string) {
  return cn(
    "w-full rounded-xl border text-[15px] transition-[border-color,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-4",
    tone === "dark"
      ? "border-white/15 bg-white/[0.06] text-paper placeholder:text-white/50 hover:border-white/35 focus-visible:border-white focus-visible:ring-white/15"
      : "border-line bg-paper text-ink placeholder:text-mute hover:border-line-strong focus-visible:border-ink focus-visible:ring-ink/10",
    error && (tone === "dark" ? "border-[#ffb4a8]" : "border-danger"),
  );
}

function describedBy(id: string, error?: string, hint?: string) {
  return error ? `${id}-error` : hint ? `${id}-hint` : undefined;
}

type Shared = { label: string; error?: string; hint?: string; optional?: boolean; tone?: Tone; fieldClassName?: string };

export function Input({
  label,
  error,
  hint,
  optional,
  tone = "light",
  fieldClassName,
  className,
  ...props
}: Shared & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <Field id={id} label={label} error={error} hint={hint} optional={optional} tone={tone} className={fieldClassName}>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        className={cn(controlClass(tone, error), "h-12 px-4", className)}
        {...props}
      />
    </Field>
  );
}

export function Textarea({
  label,
  error,
  hint,
  optional,
  tone = "light",
  fieldClassName,
  className,
  ...props
}: Shared & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return (
    <Field id={id} label={label} error={error} hint={hint} optional={optional} tone={tone} className={fieldClassName}>
      <textarea
        id={id}
        rows={4}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        className={cn(controlClass(tone, error), "min-h-28 resize-y px-4 py-3 leading-relaxed", className)}
        {...props}
      />
    </Field>
  );
}

type Option = { value: string; label: string };

/** A styled native select. Pass `label` to render it as a labelled field. */
export function Select({
  label,
  hideLabel,
  error,
  hint,
  optional,
  tone = "light",
  fieldClassName,
  className,
  options,
  ...props
}: Shared & { options: Option[]; hideLabel?: boolean } & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  const control = (
    <div className="relative">
      <select
        id={id}
        aria-label={hideLabel ? label : undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        className={cn(controlClass(tone, error), "h-12 cursor-pointer appearance-none pr-10 pl-4", className)}
        {...props}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden
        className={cn(
          "pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2",
          tone === "dark" ? "text-white/60" : "text-ink-soft",
        )}
      />
    </div>
  );
  if (hideLabel) return <div className={fieldClassName}>{control}</div>;
  return (
    <Field id={id} label={label} error={error} hint={hint} optional={optional} tone={tone} className={fieldClassName}>
      {control}
    </Field>
  );
}

export function Checkbox({
  label,
  error,
  className,
  ...props
}: { label: ReactNode; error?: string } & Omit<InputHTMLAttributes<HTMLInputElement>, "type">) {
  const id = useId();
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-ink-soft">
        <input
          id={id}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-0.5 size-[18px] shrink-0 cursor-pointer rounded accent-ink"
          {...props}
        />
        <span>{label}</span>
      </label>
      {error && (
        <p id={`${id}-error`} className="flex items-start gap-1.5 text-[13px] font-medium text-danger">
          <CircleAlert aria-hidden className="mt-px size-3.5 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

export function FileInput({
  label,
  error,
  hint,
  accept,
  name,
}: {
  label: string;
  error?: string;
  hint?: string;
  accept: string;
  name: string;
}) {
  const id = useId();
  const [fileName, setFileName] = useState<string | null>(null);
  return (
    <Field id={id} label={label} error={error} hint={hint}>
      <div className="relative">
        <input
          id={id}
          name={name}
          type="file"
          accept={accept}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, error, hint)}
          onChange={(e) => setFileName(e.currentTarget.files?.[0]?.name ?? null)}
          className="peer absolute inset-0 z-10 cursor-pointer opacity-0"
        />
        <div
          className={cn(
            "flex items-center gap-3 rounded-xl border border-dashed px-4 py-4 transition-[border-color,box-shadow,background-color] peer-hover:border-ink peer-focus-visible:border-ink peer-focus-visible:ring-4 peer-focus-visible:ring-ink/10",
            error ? "border-danger" : "border-line-strong",
            fileName ? "bg-tint" : "bg-paper",
          )}
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-surface text-ink">
            {fileName ? <FileCheck2 aria-hidden className="size-5" /> : <FileUp aria-hidden className="size-5" />}
          </span>
          <span className="min-w-0 text-sm">
            <span className="block truncate font-medium text-ink">{fileName ?? "Choose a file or drop it here"}</span>
            <span className="block text-mute">{fileName ? "Click to replace" : "PDF or DOCX, up to 5 MB"}</span>
          </span>
        </div>
      </div>
    </Field>
  );
}

/** Hidden from people and assistive tech; bots tend to fill it in. */
export function Honeypot() {
  return (
    // inert removes the trap from the accessibility tree and from tab order in
    // every modern browser; aria-hidden and tabIndex cover older ones.
    <div aria-hidden="true" inert className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label aria-hidden="true">
        Leave this field empty
        <input
          type="text"
          name={HONEYPOT_FIELD}
          aria-hidden="true"
          tabIndex={-1}
          autoComplete="off"
          data-1p-ignore
          data-lpignore="true"
          defaultValue=""
        />
      </label>
    </div>
  );
}
