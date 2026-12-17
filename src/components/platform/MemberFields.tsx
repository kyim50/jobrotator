"use client";

import { Lock, Plus, X } from "lucide-react";
import { Checkbox, Input, Select, Textarea } from "@/components/ui/fields";
import { CATEGORIES, LOCATIONS, type Category, type Location } from "@/data/jobs";
import { cn } from "@/lib/format";
import { MEMBERSHIPS, MEMBERSHIP_FEATURES } from "@/lib/platform/membership";
import {
  GROUPS,
  GROUP_LABELS,
  WORK_KINDS,
  WORK_KIND_LABELS,
  type Group,
  type Member,
  type MembershipId,
  type WorkKind,
} from "@/lib/platform/types";
import { ChoiceCards } from "./choices";

/** A member profile while it is being edited: years are strings until saved. */
export type MemberDraft = Omit<Member, "id" | "status" | "joined" | "lastPlaced" | "placements" | "skills" | "location"> & {
  location: Location | "";
  skills: { field: Category | ""; title: string; years: string }[];
};

type SectionProps = {
  value: MemberDraft;
  onChange: (patch: Partial<MemberDraft>) => void;
  errors: Record<string, string>;
};

export function emptyDraft(): MemberDraft {
  return {
    name: "",
    email: "",
    phone: "",
    location: "",
    anyLocation: false,
    headline: "",
    about: "",
    skills: [{ field: "", title: "", years: "" }],
    kinds: ["cover", "temporary"],
    hours: "either",
    // Empty means "from today"; filled in when the form is submitted.
    availableFrom: "",
    groups: [],
    plan: "standard",
  };
}

export function draftFromMember(m: Member): MemberDraft {
  return { ...m, skills: m.skills.map((s) => ({ ...s, years: String(s.years) })) };
}

/** The draft in the shape the schemas and store expect. */
export function draftToInput(d: MemberDraft) {
  return {
    ...d,
    availableFrom: d.availableFrom || new Date().toLocaleDateString("en-CA"),
    location: d.location || undefined,
    skills: d.skills.map((s) => ({ field: s.field || undefined, title: s.title, years: s.years === "" ? undefined : Number(s.years) })),
  };
}

export function BasicsSection({ value, onChange, errors }: SectionProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div data-field="name">
        <Input label="Full name" autoComplete="name" value={value.name} onChange={(e) => onChange({ name: e.target.value })} error={errors.name} />
      </div>
      <div data-field="email">
        <Input label="Email" type="email" autoComplete="email" value={value.email} onChange={(e) => onChange({ email: e.target.value })} error={errors.email} />
      </div>
      <Input label="Phone" optional type="tel" autoComplete="tel" value={value.phone} onChange={(e) => onChange({ phone: e.target.value })} hint="So employers can reach you after you say yes." />
      <div data-field="location">
        <Select
          label="Where do you live?"
          value={value.location}
          onChange={(e) => onChange({ location: e.target.value as Location })}
          error={errors.location}
          options={[{ value: "", label: "Choose a city" }, ...LOCATIONS.map((l) => ({ value: l, label: l }))]}
        />
      </div>
      <Checkbox
        className="sm:col-span-2"
        label="I can travel to work in other cities too"
        checked={value.anyLocation}
        onChange={(e) => onChange({ anyLocation: e.target.checked })}
      />
      <Input
        fieldClassName="sm:col-span-2"
        label="Headline"
        optional
        placeholder="Line cook who is great with guests"
        value={value.headline}
        onChange={(e) => onChange({ headline: e.target.value })}
      />
      <Textarea
        fieldClassName="sm:col-span-2"
        label="About you"
        optional
        placeholder="What you have done, what you enjoy and what you are great at."
        value={value.about}
        onChange={(e) => onChange({ about: e.target.value })}
      />
    </div>
  );
}

const SKILL_NAMES = ["Primary skill", "Second skill", "Third skill"];
const SKILL_HINTS = [
  "What you are best at. You are offered these roles first.",
  "If there is nothing in your primary field, you are offered these next.",
  "One more door that can open for you.",
];

export function SkillsSection({ value, onChange, errors }: SectionProps) {
  const skills = value.skills;
  const setSkill = (i: number, patch: Partial<MemberDraft["skills"][number]>) =>
    onChange({ skills: skills.map((s, j) => (j === i ? { ...s, ...patch } : s)) });

  return (
    <div className="flex flex-col gap-4">
      {skills.map((s, i) => (
        <fieldset key={i} className="relative rounded-[1.25rem] border border-line p-4 sm:p-5">
          <legend className="sr-only">{SKILL_NAMES[i]}</legend>
          <div className="mb-4 flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span
                aria-hidden
                className={cn(
                  "grid size-8 shrink-0 place-items-center rounded-full font-display text-sm font-medium",
                  i === 0 ? "bg-ink text-paper" : "bg-surface text-ink",
                )}
              >
                {i + 1}
              </span>
              <div>
                <p className="font-medium text-ink">{SKILL_NAMES[i]}</p>
                <p className="text-[14px] text-mute">{SKILL_HINTS[i]}</p>
              </div>
            </div>
            {i > 0 && (
              <button
                type="button"
                onClick={() => onChange({ skills: skills.filter((_, j) => j !== i) })}
                aria-label={`Remove ${SKILL_NAMES[i].toLowerCase()}`}
                className="grid size-9 shrink-0 place-items-center rounded-full text-ink-soft transition-colors hover:bg-surface hover:text-ink"
              >
                <X aria-hidden className="size-4" />
              </button>
            )}
          </div>
          <div className="grid gap-3 sm:grid-cols-[1fr_1.3fr_0.6fr]">
            <div data-field={`skills.${i}.field`}>
              <Select
                label="Field"
                value={s.field}
                onChange={(e) => setSkill(i, { field: e.target.value as Category })}
                error={errors[`skills.${i}.field`]}
                options={[{ value: "", label: "Choose a field" }, ...CATEGORIES.map((c) => ({ value: c, label: c }))]}
              />
            </div>
            <div data-field={`skills.${i}.title`}>
              <Input
                label="What you do"
                placeholder={["Line cook", "Front desk", "Office cleaning"][i]}
                value={s.title}
                onChange={(e) => setSkill(i, { title: e.target.value })}
                error={errors[`skills.${i}.title`]}
              />
            </div>
            <div data-field={`skills.${i}.years`}>
              <Input
                label="Years"
                type="number"
                min={0}
                max={60}
                inputMode="numeric"
                value={s.years}
                onChange={(e) => setSkill(i, { years: e.target.value })}
                error={errors[`skills.${i}.years`]}
              />
            </div>
          </div>
        </fieldset>
      ))}
      {errors.skills && <p className="text-[14px] font-medium text-danger">{errors.skills}</p>}
      {skills.length < 3 && (
        <button
          type="button"
          onClick={() => onChange({ skills: [...skills, { field: "", title: "", years: "" }] })}
          className="flex items-center justify-center gap-2 rounded-[1.25rem] border border-dashed border-line-strong px-4 py-4 font-medium text-ink transition-colors hover:border-ink hover:bg-surface"
        >
          <Plus aria-hidden className="size-4" />
          Add a {skills.length === 1 ? "second" : "third"} skill
        </button>
      )}
    </div>
  );
}

export function AvailabilitySection({ value, onChange, errors }: SectionProps) {
  return (
    <div className="flex flex-col gap-6">
      <div data-field="kinds">
        <ChoiceCards
          legend="What kind of work are you open to?"
          hint="Choose all that apply. Cover and temporary work is the fastest way to build experience."
          multiple
          choices={WORK_KINDS.map((k) => ({ value: k, label: WORK_KIND_LABELS[k].label, hint: WORK_KIND_LABELS[k].hint }))}
          value={value.kinds}
          onChange={(v) => onChange({ kinds: v as WorkKind[] })}
          error={errors.kinds}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label="Hours"
          value={value.hours}
          onChange={(e) => onChange({ hours: e.target.value as MemberDraft["hours"] })}
          options={[
            { value: "either", label: "Full-time or part-time" },
            { value: "full", label: "Full-time only" },
            { value: "part", label: "Part-time only" },
          ]}
        />
        <div data-field="availableFrom">
          <Input
            label="Available from"
            hint="Leave empty if you can start now."
            type="date"
            value={value.availableFrom}
            onChange={(e) => onChange({ availableFrom: e.target.value })}
            error={errors.availableFrom}
          />
        </div>
      </div>
      <div>
        <ChoiceCards
          legend="Anything you would like us to know?"
          hint="Optional and private. It helps us point you to the right programmes. Employers never see it and it never changes your place in line."
          multiple
          choices={GROUPS.map((g) => ({ value: g, label: GROUP_LABELS[g] }))}
          value={value.groups}
          onChange={(v) => onChange({ groups: v as Group[] })}
        />
        <p className="mt-2 flex items-center gap-1.5 text-[14px] text-mute">
          <Lock aria-hidden className="size-3.5" />
          Private to you and the Job Rotator team.
        </p>
      </div>
    </div>
  );
}

export function PlanSection({ value, onChange, errors }: SectionProps) {
  return (
    <div className="flex flex-col gap-5">
      <fieldset>
        <legend className="sr-only">Membership</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {MEMBERSHIPS.map((m) => {
            const on = value.plan === m.id;
            return (
              <label
                key={m.id}
                className={cn(
                  "flex cursor-pointer flex-col gap-1 rounded-[1.25rem] border p-5 transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-ink/10",
                  on ? "border-ink bg-ink text-paper" : "border-line hover:border-line-strong",
                )}
              >
                <input
                  type="radio"
                  name="plan"
                  value={m.id}
                  checked={on}
                  onChange={() => onChange({ plan: m.id as MembershipId })}
                  className="sr-only"
                />
                <span className="flex items-baseline justify-between gap-3">
                  <span className="font-display text-xl font-medium tracking-[-0.03em]">{m.name}</span>
                  <span className="font-display text-xl font-medium tabular-nums">
                    {m.price === 0 ? "Free" : `$${m.price}`}
                    {m.price > 0 && <span className={cn("text-[14px] font-normal", on ? "text-white/75" : "text-mute")}> /month</span>}
                  </span>
                </span>
                <span className={cn("text-[14px]", on ? "text-white/80" : "text-ink-soft")}>{m.who}</span>
              </label>
            );
          })}
        </div>
      </fieldset>
      {errors.plan && <p className="text-[14px] font-medium text-danger">{errors.plan}</p>}
      <div className="rounded-[1.25rem] bg-surface p-5">
        <p className="font-medium text-ink">Every plan includes</p>
        <ul className="mt-2 grid gap-1.5 text-[15px] text-ink-soft sm:grid-cols-2">
          {MEMBERSHIP_FEATURES.map((f) => (
            <li key={f} className="flex items-start gap-2">
              <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
              {f}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[14px] text-mute">
          Sample prices in CAD. Paying more never moves anyone up the line.
        </p>
      </div>
    </div>
  );
}
