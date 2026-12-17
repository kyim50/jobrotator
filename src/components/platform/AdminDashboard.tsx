"use client";

import { BellRing, Building2, CircleCheck, DollarSign, LogOut, Plus, RefreshCw, Search, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/format";
import { shortDate } from "@/lib/platform/format";
import { getMembership } from "@/lib/platform/membership";
import { queueCounts } from "@/lib/platform/rotation";
import { platform } from "@/lib/platform/store";
import { GROUP_LABELS, type Member, type OpeningStatus, type PlatformState } from "@/lib/platform/types";
import { OpeningCard } from "./OpeningCard";
import { OpeningForm } from "./OpeningForm";
import { PlatformShell } from "./PlatformShell";
import { Chip, EmptyPanel, Panel, PanelTitle, StatTile, Tabs } from "./ui";

type Tab = "overview" | "openings" | "members" | "employers" | "post";

export function AdminDashboard() {
  return <PlatformShell role="admin">{(state) => <Dashboard state={state} />}</PlatformShell>;
}

function Dashboard({ state }: { state: PlatformState }) {
  const [tab, setTab] = useState<Tab>("overview");
  const members = useMemo(() => new Map(state.members.map((m) => [m.id, m])), [state.members]);
  const employerNames = useMemo(() => new Map(state.employers.map((e) => [e.id, e.name])), [state.employers]);

  const open = state.openings.filter((o) => o.status === "open");
  const offers = open.reduce((n, o) => n + queueCounts(o).offered, 0);
  const revenue = state.members
    .filter((m) => m.status !== "paused")
    .reduce((sum, m) => sum + getMembership(m.plan).price, 0);

  return (
    <div className="mt-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-ink-soft">Admin</p>
          <h1 className="font-display text-[clamp(2.2rem,5vw,3.5rem)] leading-[1] font-medium tracking-[-0.045em]">
            Job Rotator at a glance.
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => setTab("post")}>
            <Plus aria-hidden className="size-4" />
            Add an opening
          </Button>
          <Button variant="outline" onClick={() => platform.signOut()}>
            <LogOut aria-hidden className="size-4" />
            Sign out
          </Button>
        </div>
      </div>

      <div className="mt-6">
        <Tabs<Tab>
          label="Admin sections"
          value={tab}
          onChange={setTab}
          tabs={[
            { id: "overview", label: "Overview" },
            { id: "openings", label: "Openings", count: state.openings.length },
            { id: "members", label: "Members", count: state.members.length },
            { id: "employers", label: "Employers", count: state.employers.length },
            { id: "post", label: "Add an opening" },
          ]}
        />
      </div>

      <div className="mt-6">
        {tab === "overview" && (
          <div className="flex flex-col gap-6">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <StatTile tone="ink" icon={DollarSign} label="Monthly memberships" value={`$${revenue}`} hint="Sample prices, active members" />
              <StatTile icon={Users} label="Members" value={state.members.length} hint={`${state.members.filter((m) => m.status === "available").length} available now`} />
              <StatTile icon={Building2} label="Employers" value={state.employers.length} />
              <StatTile icon={RefreshCw} label="Openings rotating" value={open.length} />
              <StatTile icon={BellRing} label="Offers out" value={offers} hint="Waiting on an answer" />
              <StatTile icon={CircleCheck} label="Filled" value={state.openings.filter((o) => o.status === "filled").length} />
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <Panel>
                <PanelTitle>Members by plan</PanelTitle>
                <Bars
                  rows={(["standard", "student", "senior", "volunteer"] as const).map((p) => ({
                    label: getMembership(p).name,
                    value: state.members.filter((m) => m.plan === p).length,
                  }))}
                />
              </Panel>
              <Panel>
                <PanelTitle>Members by primary field</PanelTitle>
                <Bars
                  rows={Object.entries(
                    state.members.reduce<Record<string, number>>((acc, m) => {
                      const f = m.skills[0]?.field;
                      if (f) acc[f] = (acc[f] ?? 0) + 1;
                      return acc;
                    }, {}),
                  )
                    .sort((a, b) => b[1] - a[1])
                    .map(([label, value]) => ({ label, value }))}
                />
              </Panel>
            </div>
          </div>
        )}

        {tab === "openings" && <OpeningsList state={state} members={members} employerNames={employerNames} />}
        {tab === "members" && <MembersTable members={state.members} />}
        {tab === "employers" && (
          <Panel className="overflow-x-auto p-0 sm:p-0">
            <table className="w-full min-w-[40rem] text-left text-[15px]">
              <thead className="border-b border-line text-[13px] text-mute">
                <tr>
                  {["Company", "Contact", "Location", "Openings", "Joined"].map((h) => (
                    <th key={h} scope="col" className="px-5 py-3 font-medium">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {state.employers.map((e) => (
                  <tr key={e.id}>
                    <th scope="row" className="px-5 py-3.5 font-medium text-ink">
                      {e.name}
                    </th>
                    <td className="px-5 py-3.5 text-ink-soft">
                      {e.contact}
                      <span className="block text-[13px] text-mute">{e.email}</span>
                    </td>
                    <td className="px-5 py-3.5 text-ink-soft">{e.location}</td>
                    <td className="px-5 py-3.5 text-ink-soft tabular-nums">
                      {state.openings.filter((o) => o.employerId === e.id).length}
                    </td>
                    <td className="px-5 py-3.5 text-ink-soft">{shortDate(e.joined, true)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Panel>
        )}
        {tab === "post" && (
          <Panel>
            <PanelTitle>Add an opening for an employer</PanelTitle>
            <p className="-mt-2 mb-6 text-ink-soft">
              It goes live on the job board at once and the rotation starts straight away.
            </p>
            <OpeningForm
              employer={null}
              employers={state.employers}
              onCancel={() => setTab("openings")}
              onSubmit={(input) => {
                platform.postOpening(input);
                setTab("openings");
              }}
            />
          </Panel>
        )}
      </div>
    </div>
  );
}

function Bars({ rows }: { rows: { label: string; value: number }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="flex flex-col gap-3">
      {rows.map((r) => (
        <li key={r.label} className="grid grid-cols-[8.5rem_1fr_2rem] items-center gap-3 text-[15px]">
          <span className="truncate text-ink-soft">{r.label}</span>
          <span className="h-3 overflow-hidden rounded-full bg-surface">
            <span
              className="block h-full rounded-full bg-ink transition-[width] duration-700"
              style={{ width: `${(r.value / max) * 100}%` }}
            />
          </span>
          <span className="text-right font-medium text-ink tabular-nums">{r.value}</span>
        </li>
      ))}
    </ul>
  );
}

const STATUS_FILTERS: { id: OpeningStatus | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "open", label: "Rotating" },
  { id: "paused", label: "Paused" },
  { id: "filled", label: "Filled" },
  { id: "closed", label: "Closed" },
];

function OpeningsList({
  state,
  members,
  employerNames,
}: {
  state: PlatformState;
  members: Map<string, Member>;
  employerNames: Map<string, string>;
}) {
  const [filter, setFilter] = useState<OpeningStatus | "all">("all");
  const list = state.openings.filter((o) => filter === "all" || o.status === filter);
  return (
    <div className="flex flex-col gap-3">
      <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-1.5">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={cn(
              "h-9 rounded-full border px-3.5 text-[14px] font-medium transition-colors",
              filter === f.id ? "border-ink bg-ink text-paper" : "border-line text-ink-soft hover:border-ink hover:text-ink",
            )}
          >
            {f.label}
          </button>
        ))}
      </div>
      {list.length === 0 ? (
        <EmptyPanel icon={RefreshCw} title="Nothing here" />
      ) : (
        list.map((o) => (
          <OpeningCard key={o.id} opening={o} members={members} employer={employerNames.get(o.employerId)} view="admin" />
        ))
      )}
    </div>
  );
}

function MembersTable({ members }: { members: Member[] }) {
  const [q, setQ] = useState("");
  const needle = q.trim().toLowerCase();
  const list = members.filter(
    (m) =>
      !needle ||
      [m.name, m.location, ...m.skills.flatMap((s) => [s.field, s.title])].join(" ").toLowerCase().includes(needle),
  );
  return (
    <div className="flex flex-col gap-3">
      <label className="flex h-12 items-center gap-3 rounded-full border border-line bg-paper px-4 focus-within:border-ink">
        <Search aria-hidden className="size-4 text-ink-soft" />
        <span className="sr-only">Search members</span>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by name, city or skill"
          className="w-full bg-transparent text-base text-ink placeholder:text-mute focus:outline-none"
        />
      </label>
      <Panel className="overflow-x-auto p-0 sm:p-0">
        <table className="w-full min-w-[52rem] text-left text-[15px]">
          <thead className="border-b border-line text-[13px] text-mute">
            <tr>
              {["Member", "Skills (1st, 2nd, 3rd)", "Plan", "Status", "Placements", "Private notes"].map((h) => (
                <th key={h} scope="col" className="px-5 py-3 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {list.map((m) => (
              <tr key={m.id} className="align-top">
                <th scope="row" className="px-5 py-3.5 font-medium text-ink">
                  {m.name}
                  <span className="block text-[13px] font-normal text-mute">
                    {m.location}
                    {m.anyLocation && ", will travel"}
                  </span>
                </th>
                <td className="px-5 py-3.5 text-ink-soft">
                  <ol className="flex flex-col gap-0.5">
                    {m.skills.map((s, i) => (
                      <li key={i}>
                        <span className="text-mute tabular-nums">{i + 1}.</span> {s.title}{" "}
                        <span className="text-mute">({s.field}, {s.years} yr)</span>
                      </li>
                    ))}
                  </ol>
                </td>
                <td className="px-5 py-3.5 text-ink-soft">{getMembership(m.plan).name}</td>
                <td className="px-5 py-3.5">
                  <Chip tone={m.status === "available" ? "success" : m.status === "placed" ? "ink" : "outline"}>
                    {m.status === "available" ? "Available" : m.status === "placed" ? "Placed" : "Paused"}
                  </Chip>
                </td>
                <td className="px-5 py-3.5 text-ink-soft tabular-nums">{m.placements.length}</td>
                <td className="px-5 py-3.5 text-[14px] text-mute">
                  {m.groups.length ? m.groups.map((g) => GROUP_LABELS[g]).join("; ") : "None"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </div>
  );
}
