"use client";

import { Check } from "lucide-react";
import { useId, type ReactNode } from "react";
import { cn } from "@/lib/format";

type Choice<T extends string> = { value: T; label: string; hint?: string; icon?: ReactNode };

/**
 * Large tappable options for a single or multiple choice: easier to read and
 * hit than small radios and checkboxes, especially for older users.
 */
export function ChoiceCards<T extends string>({
  legend,
  choices,
  value,
  onChange,
  multiple = false,
  error,
  hint,
  columns = 2,
}: {
  legend: string;
  choices: Choice<T>[];
  value: T | T[];
  onChange: (value: T | T[]) => void;
  multiple?: boolean;
  error?: string;
  hint?: string;
  columns?: 2 | 3 | 4;
}) {
  const name = useId();
  const selected = new Set(Array.isArray(value) ? value : [value]);

  function toggle(v: T) {
    if (!multiple) return onChange(v);
    const next = new Set(selected);
    if (next.has(v)) next.delete(v);
    else next.add(v);
    onChange(choices.map((c) => c.value).filter((x) => next.has(x)));
  }

  return (
    <fieldset aria-describedby={error ? `${name}-error` : hint ? `${name}-hint` : undefined}>
      <legend className="text-sm font-medium text-ink">{legend}</legend>
      {hint && (
        <p id={`${name}-hint`} className="mt-1 text-[14px] text-mute">
          {hint}
        </p>
      )}
      <div
        className={cn(
          "mt-2.5 grid gap-2",
          columns === 2 && "sm:grid-cols-2",
          columns === 3 && "sm:grid-cols-3",
          columns === 4 && "grid-cols-2 lg:grid-cols-4",
        )}
      >
        {choices.map((c) => {
          const on = selected.has(c.value);
          return (
            <label
              key={c.value}
              className={cn(
                "relative flex cursor-pointer items-start gap-3 rounded-2xl border px-4 py-3.5 transition-[border-color,background-color] has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-ink/10",
                on ? "border-ink bg-surface" : "border-line bg-paper hover:border-line-strong",
              )}
            >
              <input
                type={multiple ? "checkbox" : "radio"}
                name={name}
                value={c.value}
                checked={on}
                onChange={() => toggle(c.value)}
                className="sr-only"
              />
              <span
                aria-hidden
                className={cn(
                  "mt-0.5 grid size-5 shrink-0 place-items-center border transition-colors",
                  multiple ? "rounded-md" : "rounded-full",
                  on ? "border-ink bg-ink text-paper" : "border-line-strong bg-paper",
                )}
              >
                {on && <Check className="size-3.5" strokeWidth={3} />}
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="flex items-center gap-2 font-medium text-ink">
                  {c.icon}
                  {c.label}
                </span>
                {c.hint && <span className="mt-0.5 text-[14px] leading-snug text-ink-soft">{c.hint}</span>}
              </span>
            </label>
          );
        })}
      </div>
      {error && (
        <p id={`${name}-error`} className="mt-2 text-[14px] font-medium text-danger">
          {error}
        </p>
      )}
    </fieldset>
  );
}
