"use client";

import {
  Award,
  BellRing,
  Briefcase,
  CalendarDays,
  CircleCheck,
  Clock,
  Hourglass,
  LogOut,
  MapPin,
  PartyPopper,
  Pause,
  Play,
  Sparkles,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { CategoryIcon } from "@/components/jobs/CategoryIcon";
import { cn } from "@/lib/format";
import { dateRange, duration, formatPay, ordinal, shortDate, TIER_LABELS, timeLeft } from "@/lib/platform/format";
import { getMembership } from "@/lib/platform/membership";
import { matchTier, placeInLine } from "@/lib/platform/rotation";
import {
  issues,
  memberAvailabilitySchema,
  memberBasicsSchema,
  memberPlanSchema,
  memberSkillsSchema,
} from "@/lib/platform/schemas";
import { currentMember, employerName, platform } from "@/lib/platform/store";
import type { Member, Opening, PlatformState } from "@/lib/platform/types";
import {
  AvailabilitySection,
  BasicsSection,
  draftFromMember,
  draftToInput,
  PlanSection,
  SkillsSection,
  type MemberDraft,
} from "./MemberFields";
import { PlatformShell } from "./PlatformShell";
import { Chip, EmptyPanel, KindChip, Panel, PanelTitle, StatTile, Tabs } from "./ui";

type Tab = "overview" | "profile" | "record" | "membership";

export function MemberDashboard() {
  return <PlatformShell role="member">{(state) => <Dashboard state={state} />}</PlatformShell>;
}

function Dashboard({ state }: { state: PlatformState }) {
  const member = currentMember(state);
  const params = useSearchParams();
  const [tab, setTab] = useState<Tab>("overview");
  if (!member) return null;

  const open = state.openings.filter((o) => o.status === "open");
  const offers = open.filter((o) => o.queue.some((e) => e.memberId === member.id && e.state === "offered"));
  const inLine = open
    .map((o) => ({ opening: o, place: placeInLine(o, member.id) }))
    .filter((x): x is { opening: Opening; place: number } => x.place !== null && !offers.includes(x.opening))
    .sort((a, b) => a.place - b.place);
  const references = member.placements.filter((p) => p.reference).length;

  return (
    <div className="mt-8">
      {params.get("welcome") && (
        <div className="mb-6 flex animate-rise items-start gap-3 rounded-[1.25rem] bg-ink p-5 text-paper">
          <PartyPopper aria-hidden className="mt-0.5 size-5 shrink-0 text-accent" />
          <p>
            <strong className="font-semibold">Welcome to Job Rotator, {member.name.split(" ")[0]}.</strong>{" "}
            You are now in line for every opening that matches your skills. We will tell you the moment
            one is yours to accept.
          </p>
        </div>
      )}

      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-ink-soft">Your profile</p>
          <h1 className="font-display text-[clamp(2.2rem,5vw,3.5rem)] leading-[1] font-medium tracking-[-0.045em]">
            Hi, {member.name.split(" ")[0]}.
          </h1>
        </div>
        <Button variant="outline" size="sm" onClick={() => platform.signOut()}>
          <LogOut aria-hidden className="size-4" />
          Sign out
        </Button>
      </div>

      <div className="mt-6">
        <Tabs<Tab>
          label="Profile sections"
          value={tab}
          onChange={setTab}
          tabs={[
            { id: "overview", label: "Overview", count: offers.length || undefined },
            { id: "profile", label: "Profile and skills" },
            { id: "record", label: "My record", count: member.placements.length },
            { id: "membership", label: "Membership" },
          ]}
        />
      </div>

      <div className="mt-6">
        {tab === "overview" && (
          <div className="flex flex-col gap-6">
            <StatusBar member={member} />
            <div className="grid gap-3 sm:grid-cols-3">
              <StatTile tone="ink" icon={BellRing} label="Offers to answer" value={offers.length} hint={offers.length ? "Answer before the time runs out" : "We will let you know"} />
              <StatTile icon={Users} label="In line for" value={inLine.length} hint={inLine.length === 1 ? "opening" : "openings"} />
              <StatTile icon={Award} label="Placements" value={member.placements.length} hint={`${references} ${references === 1 ? "reference" : "references"}`} />
            </div>

            {offers.length > 0 && (
              <section aria-labelledby="offers-title">
                <h2 id="offers-title" className="mb-3 font-display text-2xl font-medium tracking-[-0.03em]">
                  {offers.length === 1 ? "This one is yours to accept" : "These are yours to accept"}
                </h2>
                <div className="flex flex-col gap-3">
                  {offers.map((o) => (
                    <OfferCard key={o.id} opening={o} member={member} state={state} />
                  ))}
                </div>
              </section>
            )}

            <Panel>
              <PanelTitle id="line-title">Your place in line</PanelTitle>
              {inLine.length === 0 ? (
                <EmptyPanel icon={Hourglass} title="Nothing in line right now">
                  {member.status === "available"
                    ? "When an opening matches one of your three skills, you join its line automatically."
                    : "You are not available, so you are not in any lines. Switch to available above when you are ready."}
                </EmptyPanel>
              ) : (
                <ul className="flex flex-col divide-y divide-line">
                  {inLine.map(({ opening, place }) => (
                    <LineRow key={opening.id} opening={opening} place={place} member={member} state={state} />
                  ))}
                </ul>
              )}
              <p className="mt-5 text-[14px] text-mute">
                Places are set by skill match, then city, then who has waited longest. Nobody can be moved
                ahead by hand, and your plan never changes your place.
              </p>
            </Panel>
          </div>
        )}
        {tab === "profile" && <ProfileEditor member={member} />}
        {tab === "record" && <Record member={member} />}
        {tab === "membership" && <Membership member={member} />}
      </div>
    </div>
  );
}

function StatusBar({ member }: { member: Member }) {
  const copy = {
    available: { label: "Available for offers", body: "You are in line for every opening that fits.", icon: CircleCheck },
    placed: { label: "On a placement", body: "You are out of the lines until it ends. Good luck!", icon: Briefcase },
    paused: { label: "Paused", body: "You are out of every line, and nobody is offered anything for you.", icon: Pause },
  }[member.status];
  return (
    <div className="flex flex-col gap-4 rounded-[1.25rem] border border-line p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "grid size-10 shrink-0 place-items-center rounded-full",
            member.status === "available" ? "bg-[#e6f4ec] text-success" : "bg-surface text-ink",
          )}
        >
          <copy.icon aria-hidden className="size-5" />
        </span>
        <div>
          <p className="font-medium text-ink">{copy.label}</p>
          <p className="text-[15px] text-ink-soft">{copy.body}</p>
        </div>
      </div>
      {member.status === "available" ? (
        <Button variant="outline" onClick={() => platform.setMemberStatus(member.id, "paused")}>
          <Pause aria-hidden className="size-4" />
          Pause for now
        </Button>
      ) : (
        <Button onClick={() => platform.setMemberStatus(member.id, "available")}>
          <Play aria-hidden className="size-4" />
          I am available again
        </Button>
      )}
    </div>
  );
}

function OfferCard({ opening, member, state }: { opening: Opening; member: Member; state: PlatformState }) {
  const entry = opening.queue.find((e) => e.memberId === member.id)!;
  const [confirmPass, setConfirmPass] = useState(false);
  return (
    <article className="overflow-hidden rounded-[1.5rem] border-2 border-accent bg-paper">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-accent-soft px-5 py-3 sm:px-6">
        <p className="flex items-center gap-2 font-medium text-ink">
          <Clock aria-hidden className="size-4 text-accent-deep" />
          Answer {entry.respondBy ? timeLeft(entry.respondBy) : "soon"}
        </p>
        <Chip tone="ink">Matched on your {TIER_LABELS[entry.tier].toLowerCase()}</Chip>
      </div>
      <div className="p-5 sm:p-6">
        <div className="flex items-start gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-ink text-paper">
            <CategoryIcon category={opening.field} className="size-5" />
          </span>
          <div className="min-w-0">
            <h3 className="font-display text-2xl leading-tight font-medium tracking-[-0.03em]">{opening.title}</h3>
            <p className="mt-1 text-ink-soft">{employerName(state, opening.employerId)}</p>
          </div>
        </div>
        <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Fact icon={CalendarDays} label="When" value={dateRange(opening.start, opening.end)} />
          <Fact icon={Hourglass} label="How long" value={duration(opening.start, opening.end)} />
          <Fact icon={MapPin} label="Where" value={`${opening.location}, ${opening.workplace.toLowerCase()}`} />
          <Fact icon={Sparkles} label="Pay" value={formatPay(opening.pay)} />
        </dl>
        <p className="mt-5 leading-relaxed text-ink-soft">{opening.summary}</p>
        {opening.coverReason && (
          <p className="mt-3 text-[15px] text-ink-soft">
            <strong className="font-medium text-ink">Cover for:</strong> {opening.coverReason.toLowerCase()}. The
            regular person keeps their job and returns when this ends.
          </p>
        )}
        {opening.requirements.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2">
            {opening.requirements.map((r) => (
              <li key={r}>
                <Chip>{r}</Chip>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <Button size="lg" onClick={() => platform.respondToOffer(opening.id, member.id, true)}>
            <CircleCheck aria-hidden className="size-4" />
            Yes, I will take it
          </Button>
          {confirmPass ? (
            <div className="flex flex-col gap-2 rounded-2xl bg-surface p-3 sm:flex-row sm:items-center">
              <p className="text-[15px] text-ink">Pass this to the next person in line?</p>
              <div className="flex gap-2">
                <Button size="sm" variant="primary" onClick={() => platform.respondToOffer(opening.id, member.id, false)}>
                  Yes, pass
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setConfirmPass(false)}>
                  Keep it
                </Button>
              </div>
            </div>
          ) : (
            <Button size="lg" variant="outline" onClick={() => setConfirmPass(true)}>
              Not this time
            </Button>
          )}
        </div>
        <p className="mt-3 text-[14px] text-mute">
          Passing never counts against you. You keep your place for everything else.
        </p>
      </div>
    </article>
  );
}

function Fact({ icon: Icon, label, value }: { icon: typeof Clock; label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-surface px-3.5 py-3">
      <dt className="flex items-center gap-1.5 text-[13px] text-mute">
        <Icon aria-hidden className="size-3.5" />
        {label}
      </dt>
      <dd className="mt-0.5 font-medium text-ink">{value}</dd>
    </div>
  );
}

function LineRow({ opening, place, member, state }: { opening: Opening; place: number; member: Member; state: PlatformState }) {
  const tier = matchTier(member, opening) ?? 0;
  const ahead = place - 1;
  return (
    <li className="flex flex-wrap items-center gap-4 py-4 first:pt-0 last:pb-0">
      <div className="flex w-16 shrink-0 flex-col items-center rounded-2xl bg-surface py-2">
        <span className="font-display text-2xl leading-none font-medium tabular-nums">{ordinal(place)}</span>
        <span className="mt-1 text-[12px] text-mute">in line</span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-medium text-ink">{opening.title}</p>
        <p className="mt-0.5 text-[15px] text-ink-soft">
          {employerName(state, opening.employerId)} · {opening.location} · {dateRange(opening.start, opening.end)}
        </p>
        <p className="mt-1.5 flex flex-wrap gap-1.5">
          <KindChip kind={opening.kind} />
          <Chip>{TIER_LABELS[tier]}</Chip>
          <Chip>{formatPay(opening.pay)}</Chip>
        </p>
      </div>
      <p className="w-full text-[15px] text-ink-soft sm:w-auto sm:max-w-[12rem] sm:text-right">
        {ahead === 0 ? "You are next." : `${ahead} ${ahead === 1 ? "person" : "people"} ahead of you`}
      </p>
    </li>
  );
}

function ProfileEditor({ member }: { member: Member }) {
  const [draft, setDraft] = useState<MemberDraft>(() => draftFromMember(member));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const props = {
    value: draft,
    onChange: (p: Partial<MemberDraft>) => {
      setSaved(false);
      setDraft((d) => ({ ...d, ...p }));
    },
    errors,
  };

  function save(e: FormEvent) {
    e.preventDefault();
    const input = draftToInput(draft);
    const found: Record<string, string> = {};
    for (const schema of [memberBasicsSchema, memberSkillsSchema, memberAvailabilitySchema]) {
      const r = schema.safeParse(input);
      if (!r.success) Object.assign(found, issues(r.error));
    }
    setErrors(found);
    if (Object.keys(found).length) {
      const first = Object.keys(found)[0];
      document.querySelector<HTMLElement>(`[data-field="${first}"] input, [data-field="${first}"] select`)?.focus();
      return;
    }
    const { plan: _plan, ...rest } = input as unknown as Member;
    void _plan;
    platform.updateMember(member.id, rest);
    setSaved(true);
  }

  return (
    <form noValidate onSubmit={save} className="flex flex-col gap-4">
      <Panel>
        <PanelTitle>About you</PanelTitle>
        <BasicsSection {...props} />
      </Panel>
      <Panel>
        <PanelTitle>Your three skills</PanelTitle>
        <SkillsSection {...props} />
      </Panel>
      <Panel>
        <PanelTitle>When you can work</PanelTitle>
        <AvailabilitySection {...props} />
      </Panel>
      <div className="sticky bottom-4 z-10 flex items-center justify-end gap-3 rounded-full border border-line bg-paper/95 p-2 pl-5 shadow-[0_20px_50px_-25px_rgb(27_58_154/0.45)] backdrop-blur">
        <p role="status" className="mr-auto text-[15px] text-ink-soft">
          {saved ? "Saved. Your lines are updated." : "Changes update your place in every line."}
        </p>
        <Button type="submit">Save profile</Button>
      </div>
    </form>
  );
}

function Record({ member }: { member: Member }) {
  const months = member.placements.reduce((sum, p) => {
    if (!p.end) return sum;
    return sum + Math.max(0, (Date.parse(p.end) - Date.parse(p.start)) / (30 * 86_400_000));
  }, 0);
  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatTile tone="ink" icon={Briefcase} label="Placements" value={member.placements.length} />
        <StatTile icon={CalendarDays} label="Experience gained" value={`${Math.round(months * 10) / 10} mo`} hint="From finished placements" />
        <StatTile icon={Award} label="References" value={member.placements.filter((p) => p.reference).length} />
      </div>
      <Panel>
        <PanelTitle>Every placement</PanelTitle>
        {member.placements.length === 0 ? (
          <EmptyPanel icon={Briefcase} title="Your first placement will show here">
            Two months here, two months there: it adds up to real experience and references.
          </EmptyPanel>
        ) : (
          <ol className="relative flex flex-col gap-5 border-l-2 border-line pl-6">
            {[...member.placements].reverse().map((p) => (
              <li key={p.id} className="relative">
                <span aria-hidden className="absolute top-1.5 -left-[31px] size-3 rounded-full border-2 border-paper bg-ink ring-2 ring-line" />
                <p className="font-medium text-ink">{p.title}</p>
                <p className="text-[15px] text-ink-soft">
                  {p.employer} · {p.start === p.end ? shortDate(p.start, true) : `${shortDate(p.start, true)} to ${p.end ? shortDate(p.end, true) : "now"}`}
                </p>
                <p className="mt-1.5">
                  {p.reference ? <Chip tone="success">Reference given</Chip> : <Chip>Reference pending</Chip>}
                </p>
              </li>
            ))}
          </ol>
        )}
      </Panel>
    </div>
  );
}

function Membership({ member }: { member: Member }) {
  const [draft, setDraft] = useState<MemberDraft>(() => draftFromMember(member));
  const [saved, setSaved] = useState(false);
  const plan = getMembership(member.plan);
  return (
    <div className="flex flex-col gap-4">
      <div className="on-ink flex flex-col gap-1 rounded-[1.5rem] bg-ink p-6 text-paper sm:p-7">
        <p className="text-white/75">Current plan</p>
        <p className="font-display text-3xl font-medium tracking-[-0.04em]">
          {plan.name} · {plan.price === 0 ? "Free" : `$${plan.price}/month`}
        </p>
        <p className="text-white/80">Member since {shortDate(member.joined, true)}</p>
      </div>
      <Panel>
        <PanelTitle>Change plan</PanelTitle>
        <PlanSection
          value={draft}
          errors={{}}
          onChange={(p) => {
            setSaved(false);
            setDraft((d) => ({ ...d, ...p }));
          }}
        />
        <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
          <p role="status" className="text-[15px] text-ink-soft">
            {saved ? "Plan updated." : ""}
          </p>
          <Button
            disabled={draft.plan === member.plan}
            onClick={() => {
              if (memberPlanSchema.safeParse(draft).success) {
                platform.updateMember(member.id, { plan: draft.plan });
                setSaved(true);
              }
            }}
          >
            Switch to {getMembership(draft.plan).name}
          </Button>
        </div>
        <p className="mt-4 text-[14px] text-mute">
          Billing, receipts and cancelling through Stripe arrive with the backend.{" "}
          <Link href="/#contact" className="underline underline-offset-4">
            Questions? Contact us.
          </Link>
        </p>
      </Panel>
    </div>
  );
}
