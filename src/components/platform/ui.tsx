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
        tone === "ink" ? "on-ink bg-ink text-paper" : "bg-surface text-ink",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className={cn("text-sm font-medium", tone === "ink" ? "text-white/80" : "text-ink-soft")}>{label}</p>
        {Icon && <Icon aria-hidden className={cn("size-4", tone === "ink" ? "text-accent" : "text-ink-soft")} />}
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
      <span className="grid size-12 place-items-center rounded-full bg-surface text-ink">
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
      className="-mx-5 flex gap-1 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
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
              "inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-[15px] font-medium transition-colors",
              active ? "bg-ink text-paper" : "text-ink-soft hover:bg-surface hover:text-ink",
            )}
          >
            {t.label}
            {t.count !== undefined && (
              <span
                className={cn(
                  "rounded-full px-1.5 text-[12px] tabular-nums",
                  active ? "bg-white/20 text-paper" : "bg-surface text-ink-soft",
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
