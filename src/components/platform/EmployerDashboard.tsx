"use client";

import { BellRing, Briefcase, CircleCheck, LogOut, Plus, RefreshCw, Siren, Users } from "lucide-react";
import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/fields";
import { LOCATIONS, type Location } from "@/data/jobs";
import { queueCounts } from "@/lib/platform/rotation";
import { employerSchema, issues } from "@/lib/platform/schemas";
import { currentEmployer, platform } from "@/lib/platform/store";
import type { Opening, PlatformState } from "@/lib/platform/types";
import { ActivityFeed } from "./ActivityFeed";
import { OpeningCard } from "./OpeningCard";
import { OpeningForm } from "./OpeningForm";
import { demoSession, PlatformShell } from "./PlatformShell";
import { EmptyPanel, Panel, PanelTitle, StatTile, Tabs } from "./ui";

type Tab = "openings" | "post";

export function EmployerDashboard() {
  return (
    <PlatformShell role="employer" signedOut={<RegisterEmployer />}>
      {(state) => <Dashboard state={state} />}
    </PlatformShell>
  );
}

function Dashboard({ state }: { state: PlatformState }) {
  const employer = currentEmployer(state);
  const [tab, setTab] = useState<Tab>("openings");
  const [justPosted, setJustPosted] = useState<string | null>(null);
  const [coverToday, setCoverToday] = useState(false);
  const members = useMemo(() => new Map(state.members.map((m) => [m.id, m])), [state.members]);
  if (!employer) return null;

  const mine = state.openings.filter((o) => o.employerId === employer.id);
  const live = mine.filter((o) => o.status === "open" || o.status === "paused");
  const past = mine.filter((o) => o.status === "filled" || o.status === "closed");
  const totals = live.reduce(
    (t, o) => {
      const c = queueCounts(o);
      return { line: t.line + c.waiting + c.offered, offers: t.offers + c.offered };
    },
    { line: 0, offers: 0 },
  );

  function posted(o: Opening) {
    setCoverToday(false);
    setJustPosted(o.id);
    setTab("openings");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="mt-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-ink-soft">Hiring for {employer.name}</p>
          <h1 className="font-display text-[clamp(2.2rem,5vw,3.5rem)] leading-[1] font-medium tracking-[-0.045em]">
            Your openings.
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={() => {
              setCoverToday(false);
              setTab("post");
            }}
          >
            <Plus aria-hidden className="size-4" />
            Post an opening
          </Button>
          <Button variant="outline" onClick={() => platform.signOut()}>
            <LogOut aria-hidden className="size-4" />
            Sign out
          </Button>
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile tone="ink" icon={RefreshCw} label="Rotating now" value={live.filter((o) => o.status === "open").length} />
        <StatTile icon={Users} label="People in line" value={totals.line} />
        <StatTile icon={BellRing} label="Offers out" value={totals.offers} hint="Waiting on an answer" />
        <StatTile icon={CircleCheck} label="Filled" value={past.filter((o) => o.status === "filled").length} />
      </div>

      <div className="mt-8">
        <Tabs<Tab>
          label="Hiring"
          value={tab}
          onChange={setTab}
          tabs={[
            { id: "openings", label: "Openings", count: mine.length },
            { id: "post", label: "Post an opening" },
          ]}
        />
      </div>

      <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0">
        {tab === "openings" ? (
          <div className="flex flex-col gap-3">
            {justPosted && (
              <p role="status" className="flex animate-rise items-start gap-2 rounded-[1.25rem] bg-[#e6f4ec] px-4 py-3 font-medium text-success">
                <CircleCheck aria-hidden className="mt-0.5 size-4 shrink-0" />
                <span>
                  Posted. It is live on the{" "}
                  <Link href="/jobs" className="underline underline-offset-4">
                    job board
                  </Link>{" "}
                  and the first person in line has been offered it.
                </span>
              </p>
            )}
            {mine.length === 0 ? (
              <EmptyPanel icon={Briefcase} title="No openings yet">
                Post your first opening and it is offered to the best-matched person straight away.
              </EmptyPanel>
            ) : (
              <>
                {live.map((o) => (
                  <OpeningCard key={o.id} opening={o} members={members} view="employer" defaultOpen={o.id === justPosted} />
                ))}
                {past.length > 0 && (
                  <>
                    <h2 className="mt-6 mb-1 font-display text-xl font-medium tracking-[-0.03em]">Filled and closed</h2>
                    {past.map((o) => (
                      <OpeningCard key={o.id} opening={o} members={members} view="employer" />
                    ))}
                  </>
                )}
              </>
            )}
          </div>
        ) : (
          <Panel>
            <PanelTitle>Post an opening</PanelTitle>
            <OpeningForm
              key={coverToday ? "cover" : "blank"}
              employer={employer}
              coverToday={coverToday}
              onCancel={() => setTab("openings")}
              onSubmit={(input) => posted(platform.postOpening(input))}
            />
          </Panel>
        )}
        </div>

        <aside aria-label="Activity and shortcuts" className="flex flex-col gap-4 lg:sticky lg:top-24">
          <div className="on-ink relative overflow-hidden rounded-[1.5rem] bg-ink p-6 text-paper">
            <span className="grid size-11 place-items-center rounded-full bg-accent text-fg">
              <Siren aria-hidden className="size-5" />
            </span>
            <p className="mt-4 font-display text-xl font-medium tracking-[-0.03em]">Someone called in sick?</p>
            <p className="mt-1.5 text-[15px] text-white/80">
              Post same-day cover and the first person in line gets it within minutes. Their job stays theirs.
            </p>
            <Button
              variant="light"
              className="mt-5 w-full"
              onClick={() => {
                setCoverToday(true);
                setTab("post");
              }}
            >
              Need cover today
            </Button>
          </div>
          <Panel className="p-5 sm:p-6">
            <h2 className="mb-5 font-display text-lg font-medium tracking-[-0.02em]">Recent activity</h2>
            <ActivityFeed state={state} openings={mine} view="employer" limit={7} />
          </Panel>
        </aside>
      </div>
    </div>
  );
}

function RegisterEmployer() {
  const [d, setD] = useState({ name: "", contact: "", email: "", location: "" as Location | "" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  function submit(e: FormEvent) {
    e.preventDefault();
    const parsed = employerSchema.safeParse({ ...d, location: d.location || undefined });
    if (!parsed.success) return setErrors(issues(parsed.error));
    platform.registerEmployer(parsed.data);
  }

  return (
    <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="on-ink flex flex-col justify-between gap-10 rounded-[1.75rem] bg-ink p-7 text-paper sm:p-10">
        <div>
          <p className="text-white/75">For HR managers</p>
          <h1 className="mt-2 font-display text-[clamp(2.2rem,4.5vw,3.4rem)] leading-[1] font-medium tracking-[-0.045em]">
            Post it once. The rotation does the rest.
          </h1>
          <p className="mt-5 max-w-md leading-relaxed text-white/80">
            Your opening goes to the best-matched person in line. If they say no, it moves to the next
            person automatically, with no favourites and no chasing.
          </p>
        </div>
        <ul className="flex flex-col gap-3 text-white/90">
          {[
            ["Cover when someone is away", "Sick days, vacation, family care, sabbaticals. They keep their job."],
            ["Matched on three skills", "Primary skill first, then second and third, so the line rarely runs dry."],
            ["Fair by design", "You see each match, not the name, until someone says yes."],
          ].map(([t, b]) => (
            <li key={t} className="flex items-start gap-3">
              <Siren aria-hidden className="mt-1 size-4 shrink-0 text-accent" />
              <span>
                <strong className="font-semibold text-paper">{t}.</strong> {b}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-[1.75rem] border border-line bg-paper p-6 sm:p-9">
        <h2 className="font-display text-2xl font-medium tracking-[-0.03em]">Register your company</h2>
        <p className="mt-2 text-ink-soft">Free to register. You can post your first opening right after.</p>
        <form noValidate onSubmit={submit} className="mt-6 grid gap-4">
          <Input label="Company name" value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} error={errors.name} autoComplete="organization" />
          <Input label="Your name" value={d.contact} onChange={(e) => setD({ ...d, contact: e.target.value })} error={errors.contact} autoComplete="name" />
          <Input label="Work email" type="email" value={d.email} onChange={(e) => setD({ ...d, email: e.target.value })} error={errors.email} autoComplete="email" />
          <Select
            label="Main location"
            value={d.location}
            onChange={(e) => setD({ ...d, location: e.target.value as Location })}
            error={errors.location}
            options={[{ value: "", label: "Choose a location" }, ...LOCATIONS.map((l) => ({ value: l, label: l }))]}
          />
          <Button type="submit" size="lg" className="mt-2">
            Register and start hiring
          </Button>
        </form>
        <div className="mt-6 border-t border-line pt-6 text-center">
          <p className="text-[15px] text-ink-soft">Just looking around?</p>
          <Button variant="outline" className="mt-3 h-auto min-h-11 py-2.5 text-center whitespace-normal!" onClick={() => platform.signIn(demoSession("employer"))}>
            Explore as Lumen &amp; Pine, a sample employer
          </Button>
        </div>
      </div>
    </div>
  );
}
