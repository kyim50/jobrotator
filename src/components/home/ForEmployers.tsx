import { BadgeCheck, FileSearch, RefreshCw, Search, type LucideIcon } from "lucide-react";
import { Container, Eyebrow, SectionHeading } from "@/components/ui/SectionHeading";
import { cn } from "@/lib/format";
import { TalentRequestForm } from "./TalentRequestForm";

const OFFERINGS: { icon: LucideIcon; title: string; body: string; highlight?: boolean }[] = [
  {
    icon: Search,
    title: "Sourcing",
    body: "We reach active and passive candidates through our network, job boards and referrals.",
  },
  {
    icon: FileSearch,
    title: "Screening",
    body: "Structured interviews, skills checks and references, so you only meet people who fit.",
  },
  {
    icon: BadgeCheck,
    title: "Placement",
    body: "Offer support, paperwork and onboarding check-ins that help new hires settle in and stay.",
  },
  {
    icon: RefreshCw,
    title: "Workforce rotation and temporary staffing",
    body: "Flexible teams for seasonal peaks, project work and cover, rotated as your needs change.",
    highlight: true,
  },
];

const NEXT_STEPS = [
  "A recruiter reviews your request",
  "We talk through the role and the team",
  "You receive a screened shortlist",
];

export function ForEmployers() {
  return (
    <section id="employers" aria-labelledby="employers-title" className="scroll-mt-24 pb-24 sm:pb-32">
      <Container>
        <SectionHeading
          id="employers-title"
          eyebrow="For employers"
          title="Build the team your work needs."
          intro="From a single key hire to a rotating seasonal crew, we handle the search so you can stay focused on running your business."
        />

        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {OFFERINGS.map((o) => (
            <li
              key={o.title}
              className={cn(
                "reveal flex flex-col rounded-[var(--radius-card)] p-7",
                o.highlight ? "bg-marigold text-ink" : "border border-line bg-surface",
              )}
            >
              <span
                className={cn(
                  "grid size-12 place-items-center rounded-2xl",
                  o.highlight ? "bg-ink text-marigold" : "bg-paper text-ink",
                )}
              >
                <o.icon aria-hidden className="size-5" />
              </span>
              <h3 className="mt-10 font-display text-xl leading-snug font-semibold tracking-tight text-balance">
                {o.title}
              </h3>
              <p className={cn("mt-3 leading-relaxed", o.highlight ? "text-ink/80" : "text-ink-soft")}>
                {o.body}
              </p>
            </li>
          ))}
        </ul>

        <div className="on-ink mt-4 grid grid-cols-1 overflow-hidden rounded-[2rem] bg-ink text-paper sm:rounded-[2.5rem] lg:grid-cols-[0.85fr_1.15fr]">
          <div className="relative flex flex-col justify-between gap-10 p-7 sm:p-10 lg:p-12">
            <div
              aria-hidden
              className="absolute -top-32 -left-32 size-96 rounded-full bg-[radial-gradient(closest-side,rgb(242_165_65/0.28),transparent)]"
            />
            <div className="relative">
              <Eyebrow tone="dark">Request talent</Eyebrow>
              <h3 className="mt-5 font-display text-[clamp(1.9rem,3.4vw,2.75rem)] leading-[1.05] font-semibold tracking-[-0.025em] text-balance">
                Tell us who you need. We will take it from there.
              </h3>
            </div>
            <ol className="relative space-y-4">
              {NEXT_STEPS.map((step, i) => (
                <li key={step} className="flex items-center gap-4 text-white/85">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full border border-white/20 font-display text-sm font-semibold text-marigold">
                    {i + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </div>
          <div className="p-2 sm:p-3">
            <div className="h-full rounded-[1.6rem] bg-surface p-6 text-ink sm:rounded-[2rem] sm:p-9">
              <TalentRequestForm />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
