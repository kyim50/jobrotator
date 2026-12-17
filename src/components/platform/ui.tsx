import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/format";
import { WORK_KIND_LABELS, type OpeningStatus, type QueueState, type WorkKind } from "@/lib/platform/types";

export function Panel({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("rounded-[1.5rem] border border-line bg-paper p-5 sm:p-7", className)}>{children}</div>;
}

export function PanelTitle({ children, action, id }: { children: ReactNode; action?: ReactNode; id?: string }) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <h2 id={id} className="font-display text-xl font-medium tracking-[-0.03em] sm:text-2xl">
        {children}
      </h2>
      {action}
    </div>
  );
}

export function StatTile({
  label,
  value,
  hint,
  icon: Icon,
  tone = "light",
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: LucideIcon;
  tone?: "light" | "ink";
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-[1.25rem] p-5",
        tone === "ink" ? "on-ink bg-ink text-paper" : "bg-surface text-fg",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className={cn("text-sm font-medium", tone === "ink" ? "text-white/80" : "text-ink-soft")}>{label}</p>
        {Icon && <Icon aria-hidden className={cn("size-4", tone === "ink" ? "text-white/80" : "text-ink-soft")} />}
      </div>
      <p className="font-display text-3xl font-medium tracking-[-0.04em] tabular-nums">{value}</p>
      {hint && <p className={cn("text-[14px]", tone === "ink" ? "text-white/75" : "text-mute")}>{hint}</p>}
    </div>
  );
}

const CHIP_TONES = {
  neutral: "bg-surface text-ink-soft",
  ink: "bg-ink text-paper",
  accent: "bg-accent-soft text-accent-deep",
  success: "bg-[#e6f4ec] text-success",
  danger: "bg-[#fdecea] text-danger",
  outline: "border border-line-strong text-ink-soft",
} as const;

export function Chip({
  tone = "neutral",
  className,
  children,
}: {
  tone?: keyof typeof CHIP_TONES;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[13px] font-medium whitespace-nowrap",
        CHIP_TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function KindChip({ kind }: { kind: WorkKind }) {
  return <Chip tone={kind === "cover" ? "accent" : "outline"}>{WORK_KIND_LABELS[kind].label}</Chip>;
}

export const QUEUE_STATE_LABELS: Record<QueueState, string> = {
  waiting: "In line",
  offered: "Offer out",
  accepted: "Said yes",
  declined: "Passed",
  expired: "No answer",
};

export function QueueStateChip({ state }: { state: QueueState }) {
  const tone =
    state === "accepted" ? "success" : state === "offered" ? "accent" : state === "waiting" ? "neutral" : "outline";
  return <Chip tone={tone}>{QUEUE_STATE_LABELS[state]}</Chip>;
}

export function OpeningStatusChip({ status }: { status: OpeningStatus }) {
  const map: Record<OpeningStatus, [string, keyof typeof CHIP_TONES]> = {
    open: ["Rotating", "ink"],
    filled: ["Filled", "success"],
    paused: ["Paused", "outline"],
    closed: ["Closed", "outline"],
  };
  const [label, tone] = map[status];
  return <Chip tone={tone}>{label}</Chip>;
}

export function EmptyPanel({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-[1.5rem] border border-dashed border-line-strong px-6 py-12 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-surface text-fg">
        <Icon aria-hidden className="size-5" />
      </span>
      <p className="font-display text-lg font-medium tracking-[-0.02em]">{title}</p>
      {children && <div className="max-w-sm text-ink-soft">{children}</div>}
    </div>
  );
}

/** A row of tab buttons. Keeps state in the parent; arrow keys move between tabs. */
export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  label,
}: {
  tabs: { id: T; label: string; count?: number }[];
  value: T;
  onChange: (id: T) => void;
  label: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className="flex max-w-full gap-0.5 overflow-x-auto rounded-full border border-line bg-surface/80 p-1 [scrollbar-width:none] sm:inline-flex [&::-webkit-scrollbar]:hidden"
      onKeyDown={(e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        const i = tabs.findIndex((t) => t.id === value);
        const next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
        onChange(next.id);
        e.currentTarget.querySelector<HTMLButtonElement>(`[data-tab="${next.id}"]`)?.focus();
      }}
    >
      {tabs.map((t) => {
        const active = t.id === value;
        return (
          <button
            key={t.id}
            type="button"
            role="tab"
            data-tab={t.id}
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(t.id)}
            className={cn(
              "inline-flex h-9 shrink-0 items-center gap-2 rounded-full px-4 text-[15px] font-medium transition-[background-color,color,box-shadow] duration-200",
              active ? "bg-paper text-ink shadow-soft" : "text-fg/75 hover:bg-paper/70 hover:text-fg",
            )}
          >
            {t.label}
            {t.count !== undefined && (
              <span
                className={cn(
                  "rounded-full px-1.5 text-[12px] tabular-nums",
                  active ? "bg-ink text-paper" : "bg-line text-ink-soft",
                )}
              >
                {t.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export type HeroStat = { label: string; value: ReactNode; hint?: string; icon?: LucideIcon };

/**
 * The royal blue header every dashboard opens with: who you are, your status,
 * your main actions and your key numbers, all in one card.
 */
export function DashboardHero({
  initials,
  eyebrow,
  title,
  subtitle,
  actions,
  stats,
  children,
}: {
  initials: string;
  eyebrow: string;
  title: string;
  subtitle?: ReactNode;
  actions?: ReactNode;
  stats: HeroStat[];
  /** Extra controls under the subtitle, such as a status switch. */
  children?: ReactNode;
}) {
  return (
    <section className="on-ink relative overflow-hidden rounded-[2rem] bg-ink p-6 text-paper sm:p-8">
      <div aria-hidden className="pointer-events-none absolute -top-24 -right-20 size-80 rounded-full border-[28px] border-white/[0.05]" />
      <div aria-hidden className="pointer-events-none absolute -bottom-32 left-1/3 size-72 rounded-full border-[22px] border-white/[0.04]" />
      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex items-start gap-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white/15 font-display text-xl font-medium tracking-[-0.03em] ring-1 ring-white/20 sm:size-16 sm:text-2xl">
            {initials}
          </span>
          <div className="min-w-0">
            <p className="text-[15px] text-white/75">{eyebrow}</p>
            <h1 className="mt-0.5 font-display text-[clamp(1.9rem,4vw,2.75rem)] leading-[1.02] font-medium tracking-[-0.045em]">
              {title}
            </h1>
            {subtitle && <p className="mt-2 max-w-xl text-white/80">{subtitle}</p>}
            {children && <div className="mt-4">{children}</div>}
          </div>
        </div>
        {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
      </div>
      <dl
        className={cn(
          "relative mt-6 grid gap-2 sm:mt-7 sm:gap-2.5",
          stats.length >= 4 && "max-sm:[&>*:last-child:nth-child(odd)]:col-span-2",
          stats.length === 3 && "grid-cols-3",
          stats.length === 4 && "grid-cols-2 lg:grid-cols-4",
          stats.length >= 5 && "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5",
        )}
      >
        {stats.map((st) => (
          <div key={st.label} className="min-w-0 rounded-2xl bg-white/[0.09] px-3 py-3 ring-1 ring-white/10 sm:px-4 sm:py-3.5">
            <dt className="flex min-h-[2lh] items-start justify-between gap-2 text-[13px] leading-tight text-white/75 sm:min-h-0 sm:items-center sm:text-[14px]">
              <span className="sm:truncate">{st.label}</span>
              {st.icon && <st.icon aria-hidden className="hidden size-4 shrink-0 text-white/60 sm:block" />}
            </dt>
            <dd className="mt-1.5 flex items-baseline gap-2">
              <span className="font-display text-2xl font-medium tracking-[-0.04em] tabular-nums sm:text-3xl">{st.value}</span>
              {st.hint && <span className="hidden truncate text-[13px] text-white/65 sm:inline">{st.hint}</span>}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function initialsOf(name: string) {
  return name
    .replace(/[^\p{L}\s]/gu, "")
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
