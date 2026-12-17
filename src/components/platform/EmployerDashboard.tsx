"use client";

import { BellRing, Briefcase, CircleCheck, LogOut, Plus, RefreshCw, Siren, Users } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { queueCounts } from "@/lib/platform/rotation";
import { currentEmployer, platform } from "@/lib/platform/store";
import type { Opening, PlatformState } from "@/lib/platform/types";
import { ActivityFeed } from "./ActivityFeed";
import { OpeningCard } from "./OpeningCard";
import { OpeningForm } from "./OpeningForm";
import { PlatformShell } from "./PlatformShell";
import { Chip, DashboardHero, EmptyPanel, initialsOf, Panel, PanelTitle, Tabs } from "./ui";

type Tab = "openings" | "post";

export function EmployerDashboard() {
  return (
    <PlatformShell role="employer">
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
  const myBuyouts = state.buyouts.filter((b) => b.employerId === employer.id);
  const hiredCount = myBuyouts.filter((b) => b.status === "accepted" || b.status === "paid").length;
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
      <DashboardHero
        initials={initialsOf(employer.name)}
        eyebrow="Hiring dashboard"
        title={employer.name}
        subtitle={`${employer.contact} · ${employer.location}. Post once and the rotation offers it in order.`}
        actions={
          <>
            <Button
              variant="light"
              size="sm"
              onClick={() => {
                setCoverToday(false);
                setTab("post");
              }}
            >
              <Plus aria-hidden className="size-4" />
              Post an opening
            </Button>
            <Button variant="outline-light" size="sm" onClick={() => platform.signOut()}>
              <LogOut aria-hidden className="size-4" />
              Sign out
            </Button>
          </>
        }
        stats={[
          { label: "Rotating now", value: live.filter((o) => o.status === "open").length, icon: RefreshCw },
          { label: "People in line", value: totals.line, icon: Users },
          { label: "Offers out", value: totals.offers, hint: totals.offers ? "waiting" : undefined, icon: BellRing },
          { label: "Filled", value: past.filter((o) => o.status === "filled").length, hint: hiredCount ? `${hiredCount} hired` : undefined, icon: CircleCheck },
        ]}
      />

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
        <div key={tab} className="content-in min-w-0">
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
            <span className="grid size-11 place-items-center rounded-full bg-white/15 text-paper">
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
            <h2 className="font-display text-lg font-medium tracking-[-0.02em]">Hiring permanently</h2>
            <p className="mt-1 text-[14px] text-ink-soft">
              Want to keep someone who covered for you? Buy out their contract from their row in the line. The buyout
              is paid to them as startup money.
            </p>
            {myBuyouts.length > 0 && (
              <ul className="mt-4 flex flex-col gap-2">
                {myBuyouts.map((b) => (
                  <li key={b.id} className="flex items-center justify-between gap-3 rounded-xl bg-surface px-3 py-2.5 text-[14px]">
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-fg">{members.get(b.memberId)?.name ?? "Member"}</span>
                      <span className="block text-mute">
                        {b.role} · ${b.amount.toLocaleString("en-CA")}
                      </span>
                    </span>
                    <Chip tone={b.status === "offered" ? "accent" : b.status === "declined" ? "outline" : "success"}>
                      {b.status === "offered" ? "Waiting" : b.status === "declined" ? "Declined" : b.status === "paid" ? "Paid" : "Hired"}
                    </Chip>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <Panel className="p-5 sm:p-6">
            <h2 className="mb-5 font-display text-lg font-medium tracking-[-0.02em]">Recent activity</h2>
            <ActivityFeed state={state} openings={mine} view="employer" limit={7} />
          </Panel>
        </aside>
      </div>
    </div>
  );
}
