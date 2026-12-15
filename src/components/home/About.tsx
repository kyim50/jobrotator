import { Lightbulb, MessagesSquare, ShieldCheck, Target, type LucideIcon } from "lucide-react";
import { Container, SectionHeading } from "@/components/ui/SectionHeading";

const VALUES: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: Lightbulb,
    title: "Innovation",
    body: "We keep looking for better ways to match people with work, from how we search to how we follow up.",
  },
  {
    icon: Target,
    title: "Commitment",
    body: "We stay with candidates and employers past the offer, because a good placement is one that lasts.",
  },
  {
    icon: ShieldCheck,
    title: "Accountability",
    body: "We own our recommendations and our promises, and we tell you plainly when something changes.",
  },
  {
    icon: MessagesSquare,
    title: "Effective communication",
    body: "Clear, honest and timely updates at every step, so nobody is left wondering where things stand.",
  },
];

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="scroll-mt-24 pb-24 sm:pb-32">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-end">
          <SectionHeading id="about-title" eyebrow="About Job Rotator" title="Work that moves people forward." />
          <div className="space-y-4 text-lg leading-relaxed text-pretty text-ink-soft">
            <p>
              Job Rotator exists to connect talent with opportunity. We work alongside candidates and
              employers to make every placement a good fit, for the person and for the business.
            </p>
            <p>
              Careers rarely move in a straight line. We help people take the next step, and help
              businesses build teams that can flex as their work changes.
            </p>
          </div>
        </div>

        <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((v, i) => (
            <li
              key={v.title}
              className={
                i === 0
                  ? "reveal grain on-ink relative overflow-hidden rounded-[var(--radius-card)] bg-ink p-7 text-paper"
                  : "reveal rounded-[var(--radius-card)] border border-line bg-surface p-7"
              }
            >
              <v.icon aria-hidden className={i === 0 ? "size-6 text-marigold" : "size-6 text-marigold-deep"} />
              <h3 className="mt-12 font-display text-xl font-semibold tracking-tight">{v.title}</h3>
              <p className={i === 0 ? "mt-3 leading-relaxed text-white/75" : "mt-3 leading-relaxed text-ink-soft"}>
                {v.body}
              </p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
