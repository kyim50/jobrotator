import { ArrowUpRight, Lightbulb, MessagesSquare, ShieldCheck, Target, type LucideIcon } from "lucide-react";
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
                  ? "reveal on-ink relative overflow-hidden rounded-[1.5rem] bg-ink p-6 text-paper sm:p-7"
                  : "reveal rounded-[1.5rem] bg-surface p-6 sm:p-7"
              }
            >
              <v.icon aria-hidden className={i === 0 ? "size-6 text-paper" : "size-6 text-ink"} />
              <h3 className="mt-12 font-display text-xl font-medium tracking-[-0.03em]">{v.title}</h3>
              <p className={i === 0 ? "mt-3 leading-relaxed text-white/75" : "mt-3 leading-relaxed text-ink-soft"}>
                {v.body}
              </p>
            </li>
          ))}
        </ul>

        <figure className="reveal mt-3 grid grid-cols-1 items-center gap-8 rounded-[1.5rem] bg-taupe p-6 sm:p-10 md:grid-cols-[auto_minmax(0,1fr)] md:gap-12">
          <div className="flex items-center gap-4 md:flex-col md:items-start">
            {/* A monogram stands in for a portrait. */}
            <span
              aria-hidden
              className="grid size-20 shrink-0 place-items-center rounded-full bg-ink font-display text-2xl font-medium tracking-[-0.04em] text-paper sm:size-24 sm:text-3xl"
            >
              SM
            </span>
            <figcaption>
              <span className="block font-medium">Sandra Mittoo</span>
              <span className="block text-sm text-ink-soft">Chief Executive Officer</span>
            </figcaption>
          </div>
          <div>
            <p className="text-[13px] font-medium text-ink-soft">Leadership</p>
            <p className="mt-3 font-display text-[clamp(1.5rem,2.8vw,2.25rem)] leading-[1.15] font-normal tracking-[-0.035em] text-balance">
              Job Rotator is led by Chief Executive Officer Sandra Mittoo, and every placement is
              guided by the four values above.
            </p>
            <a
              href="#contact"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline"
            >
              Get in touch with the team
              <ArrowUpRight aria-hidden className="size-3.5" />
            </a>
          </div>
        </figure>
      </Container>
    </section>
  );
}
