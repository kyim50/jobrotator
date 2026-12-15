import { ArrowUpRight, BadgeCheck, FileSearch, RefreshCw, Search, type LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import interview from "@/assets/interview.jpg";
import { Container, SectionHeading } from "@/components/ui/SectionHeading";
import { AdvertiseButton } from "@/components/payments/AdvertiseButton";
import { TalentRequestForm } from "./TalentRequestForm";

const SERVICES: { icon: LucideIcon; tag: string; title: string; body: string }[] = [
  {
    icon: Search,
    tag: "Sourcing",
    title: "Find the right people",
    body: "We reach active and passive candidates through our network, job boards and referrals.",
  },
  {
    icon: FileSearch,
    tag: "Screening",
    title: "Meet only good fits",
    body: "Structured interviews, skills checks and references before anyone reaches your desk.",
  },
  {
    icon: BadgeCheck,
    tag: "Placement",
    title: "Hire with support",
    body: "Offer support, paperwork and onboarding check-ins that help new hires settle in.",
  },
];

const STEPS = ["A recruiter reviews your request", "We talk through the role", "You receive a screened shortlist"];

export function ForEmployers() {
  return (
    <section id="employers" aria-labelledby="employers-title" className="scroll-mt-24 pb-24 sm:pb-32">
      <Container>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
          {/* Left: heading and services */}
          <div className="flex flex-col">
            <SectionHeading
              id="employers-title"
              eyebrow="For employers"
              title="Quickly build the team your work needs."
              intro="From a single key hire to a rotating seasonal crew, we handle the search so you can stay focused on running your business."
            />

            <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:mt-auto lg:pt-10">
              {SERVICES.map((s) => (
                <article key={s.tag} className="reveal flex min-h-56 flex-col rounded-[1.5rem] bg-surface p-5">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full border border-line-strong px-3 py-1 text-[12px] font-medium">{s.tag}</span>
                    <span className="grid size-9 place-items-center rounded-full bg-paper">
                      <s.icon aria-hidden className="size-4" />
                    </span>
                  </div>
                  <h3 className="mt-auto pt-8 font-display text-xl leading-tight font-medium tracking-[-0.03em]">{s.title}</h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">{s.body}</p>
                </article>
              ))}

              {/* Rotation and temporary staffing: the namesake service, on a photo crop */}
              <Link
                href="/jobs?type=Rotational"
                className="reveal group relative isolate flex min-h-56 flex-col overflow-hidden rounded-[1.5rem] bg-ink p-5 text-white"
              >
                <Image
                  src={interview}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw"
                  className="-z-10 object-cover object-[48%_40%] transition-transform duration-700 group-hover:scale-105"
                />
                <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,rgb(20_18_16/0.82)_10%,rgb(20_18_16/0.15)_70%)]" />
                <div className="flex items-center justify-between">
                  <span className="rounded-full border border-white/50 px-3 py-1 text-[12px] font-medium">Rotation</span>
                  <RefreshCw aria-hidden className="size-4" />
                </div>
                <div className="mt-auto flex items-end justify-between gap-3 pt-8">
                  <h3 className="font-display text-xl leading-tight font-medium tracking-[-0.03em]">
                    Workforce rotation and temporary staffing
                  </h3>
                  <span className="grid size-9 shrink-0 place-items-center rounded-full border border-white/60 transition-transform duration-300 group-hover:rotate-45">
                    <ArrowUpRight aria-hidden className="size-4" />
                  </span>
                </div>
              </Link>
            </div>
          </div>

          {/* Right: request talent */}
          <div className="flex flex-col rounded-[1.75rem] bg-taupe p-3 sm:rounded-[2rem]">
            <div className="flex flex-wrap items-start justify-between gap-4 p-4 sm:p-6">
              <div>
                <h3 className="font-display text-[clamp(1.6rem,2.6vw,2.1rem)] leading-tight font-medium tracking-[-0.035em]">
                  Request talent
                </h3>
                <p className="mt-1 text-sm text-ink-soft">Tell us who you need. We will take it from there.</p>
              </div>
              <AdvertiseButton size="sm" label="Or advertise a role" />
            </div>
            <ol className="flex flex-wrap gap-2 px-4 pb-4 sm:px-6">
              {STEPS.map((step, i) => (
                <li key={step} className="inline-flex items-center gap-2 rounded-full bg-paper/60 py-1 pr-3 pl-1 text-[12px] font-medium">
                  <span className="grid size-5 place-items-center rounded-full bg-ink text-[10px] text-paper">{i + 1}</span>
                  {step}
                </li>
              ))}
            </ol>
            <div className="mt-auto rounded-[1.4rem] bg-paper p-5 sm:p-7">
              <TalentRequestForm />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
