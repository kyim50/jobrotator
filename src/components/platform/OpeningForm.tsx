"use client";

import { Siren } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/fields";
import { CATEGORIES, LOCATIONS, type Category, type Location } from "@/data/jobs";
import { issues, openingSchema } from "@/lib/platform/schemas";
import type { NewOpening } from "@/lib/platform/store";
import { COVER_REASONS, WORK_KINDS, WORK_KIND_LABELS, type CoverReason, type Employer, type WorkKind } from "@/lib/platform/types";
import { ChoiceCards } from "./choices";

type Draft = {
  employerId: string;
  title: string;
  field: Category | "";
  kind: WorkKind;
  coverReason: CoverReason | "";
  location: Location | "";
  workplace: "On-site" | "Hybrid" | "Remote";
  hours: "full" | "part";
  start: string;
  end: string;
  paid: "paid" | "volunteer";
  amount: string;
  period: "hour" | "year";
  summary: string;
  requirements: string;
  spots: string;
};

function today() {
  return new Date().toLocaleDateString("en-CA");
}

function blank(employer: Employer | null): Draft {
  return {
    employerId: employer?.id ?? "",
    title: "",
    field: "",
    kind: "cover",
    coverReason: "",
    location: employer?.location ?? "",
    workplace: "On-site",
    hours: "full",
    start: today(),
    end: "",
    paid: "paid",
    amount: "",
    period: "hour",
    summary: "",
    requirements: "",
    spots: "1",
  };
}

/**
 * Post an opening. Used by employers (their company is fixed) and by the
 * admin (who picks the employer). The "Need cover today" shortcut fills in
 * a same-day sick-day cover in one tap.
 */
export function OpeningForm({
  employer,
  employers,
  onSubmit,
  onCancel,
  coverToday: startAsCover = false,
}: {
  /** Start with the same-day sick cover preset filled in. */
  coverToday?: boolean;
  employer: Employer | null;
  /** Admin only: the employers to post for. */
  employers?: Employer[];
  onSubmit: (opening: NewOpening) => void;
  onCancel?: () => void;
}) {
  const [d, setD] = useState<Draft>(() =>
    startAsCover ? { ...blank(employer), kind: "cover", coverReason: "Sick day", end: today() } : blank(employer),
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setD((prev) => ({ ...prev, [key]: value }));

  function coverToday() {
    setD((prev) => ({ ...prev, kind: "cover", coverReason: "Sick day", start: today(), end: today() }));
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    const candidate = {
      employerId: d.employerId,
      title: d.title,
      field: d.field || undefined,
      kind: d.kind,
      coverReason: d.kind === "cover" ? d.coverReason || null : null,
      location: d.location || undefined,
      workplace: d.workplace,
      hours: d.hours,
      start: d.start,
      end: d.kind === "permanent" ? null : d.end || null,
      pay: d.paid === "volunteer" ? null : { amount: Number(d.amount) || 0, period: d.period },
      summary: d.summary,
      requirements: d.requirements.split("\n").map((r) => r.trim()).filter(Boolean),
      spots: Number(d.spots) || 0,
    };
    const parsed = openingSchema.safeParse(candidate);
    if (!parsed.success) {
      const found = issues(parsed.error);
      setErrors(found);
      const first = Object.keys(found)[0];
      document.querySelector<HTMLElement>(`[data-field="${first}"] input, [data-field="${first}"] select, [data-field="${first}"] textarea`)?.focus();
      return;
    }
    setErrors({});
    onSubmit(parsed.data as NewOpening);
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-6">
      <button
        type="button"
        onClick={coverToday}
        className="flex items-center gap-3 rounded-2xl border border-accent bg-accent-soft/60 px-4 py-3 text-left transition-colors hover:bg-accent-soft"
      >
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-fg">
          <Siren aria-hidden className="size-5" />
        </span>
        <span>
          <span className="block font-medium text-fg">Need cover today?</span>
          <span className="block text-[14px] text-ink-soft">
            Someone called in sick. Fill in the role and we offer it to the first person in line right away.
          </span>
        </span>
      </button>

      {employers && (
        <div data-field="employerId">
          <Select
            label="Employer"
            value={d.employerId}
            onChange={(e) => set("employerId", e.target.value)}
            error={errors.employerId}
            options={[{ value: "", label: "Choose an employer" }, ...employers.map((x) => ({ value: x.id, label: x.name }))]}
          />
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div data-field="title">
          <Input label="Job title" value={d.title} onChange={(e) => set("title", e.target.value)} error={errors.title} placeholder="Line cook" />
        </div>
        <div data-field="field">
          <Select
            label="Field"
            value={d.field}
            onChange={(e) => set("field", e.target.value as Category)}
            error={errors.field}
            hint="We match people whose primary, second or third skill is in this field."
            options={[{ value: "", label: "Choose a field" }, ...CATEGORIES.map((c) => ({ value: c, label: c }))]}
          />
        </div>
      </div>

      <ChoiceCards
        legend="What kind of work is it?"
        choices={WORK_KINDS.map((k) => ({ value: k, label: WORK_KIND_LABELS[k].label, hint: WORK_KIND_LABELS[k].hint }))}
        value={d.kind}
        onChange={(v) => set("kind", v as WorkKind)}
        columns={4}
      />

      {d.kind === "cover" && (
        <div data-field="coverReason">
          <Select
            label="Why is cover needed?"
            value={d.coverReason}
            onChange={(e) => set("coverReason", e.target.value as CoverReason)}
            error={errors.coverReason}
            hint="The person stepping away keeps their job. Cover ends when they return."
            options={[{ value: "", label: "Choose a reason" }, ...COVER_REASONS.map((r) => ({ value: r, label: r }))]}
          />
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div data-field="start">
          <Input label="Start date" type="date" value={d.start} onChange={(e) => set("start", e.target.value)} error={errors.start} />
        </div>
        {d.kind !== "permanent" && (
          <div data-field="end">
            <Input label="End date" type="date" value={d.end} min={d.start} onChange={(e) => set("end", e.target.value)} error={errors.end} />
          </div>
        )}
        <div data-field="location">
          <Select
            label="Location"
            value={d.location}
            onChange={(e) => set("location", e.target.value as Location)}
            error={errors.location}
            options={[{ value: "", label: "Choose a location" }, ...LOCATIONS.map((l) => ({ value: l, label: l }))]}
          />
        </div>
        <Select
          label="Workplace"
          value={d.workplace}
          onChange={(e) => set("workplace", e.target.value as Draft["workplace"])}
          options={["On-site", "Hybrid", "Remote"].map((w) => ({ value: w, label: w }))}
        />
        <Select
          label="Hours"
          value={d.hours}
          onChange={(e) => set("hours", e.target.value as Draft["hours"])}
          options={[
            { value: "full", label: "Full-time hours" },
            { value: "part", label: "Part-time hours" },
          ]}
        />
        <div data-field="spots">
          <Input label="How many people?" type="number" min={1} max={50} inputMode="numeric" value={d.spots} onChange={(e) => set("spots", e.target.value)} error={errors.spots} />
        </div>
      </div>

      <ChoiceCards
        legend="Pay"
        choices={[
          { value: "paid", label: "Paid", hint: "Hourly or yearly pay" },
          { value: "volunteer", label: "Volunteer", hint: "Unpaid, offered only to volunteers" },
        ]}
        value={d.paid}
        onChange={(v) => set("paid", v as Draft["paid"])}
      />
      {d.paid === "paid" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div data-field="pay.amount">
            <Input
              label={d.period === "hour" ? "Pay per hour (CAD)" : "Pay per year (CAD)"}
              type="number"
              min={0}
              inputMode="decimal"
              value={d.amount}
              onChange={(e) => set("amount", e.target.value)}
              error={errors["pay.amount"]}
            />
          </div>
          <Select
            label="Paid by"
            value={d.period}
            onChange={(e) => set("period", e.target.value as Draft["period"])}
            options={[
              { value: "hour", label: "The hour" },
              { value: "year", label: "The year" },
            ]}
          />
        </div>
      )}

      <div data-field="summary">
        <Textarea
          label="About the work"
          value={d.summary}
          onChange={(e) => set("summary", e.target.value)}
          error={errors.summary}
          placeholder="Cover our breakfast line for two weeks while our cook is on vacation."
        />
      </div>
      <Textarea
        label="Requirements"
        optional
        hint="One per line, such as Food handler certificate."
        value={d.requirements}
        onChange={(e) => set("requirements", e.target.value)}
        rows={3}
      />

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        {onCancel && (
          <Button variant="outline" size="lg" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" size="lg">
          Post and start the rotation
        </Button>
      </div>
    </form>
  );
}
