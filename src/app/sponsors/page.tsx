import { BadgeCheck, Handshake, Megaphone, Sparkles, Users, type LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import handshake from "@/assets/welcome-handshake.jpg";
import { SponsorForm } from "@/components/sponsors/SponsorForm";
import { PageTransition } from "@/components/ui/PageTransition";
import { Container, Eyebrow } from "@/components/ui/SectionHeading";

export const metadata: Metadata = {
  title: "Sponsor and advertise",
  description:
    "Sponsor Job Rotator or advertise to people looking for work and the HR teams hiring them, and bring your own team into the rotation.",
  alternates: { canonical: "/sponsors" },
};

const OPTIONS: { icon: LucideIcon; title: string; body: string; points: string[] }[] = [
  {
    icon: Megaphone,
    title: "Advertise on the website",
    body: "A sponsored placement on the job board and home page, seen by people looking for work and the employers hiring them.",
    points: ["Your logo and message", "Links straight to your site", "Clearly labelled as sponsored"],
  },
  {
    icon: Sparkles,
    title: "Sponsor a programme",
    body: "Put your name behind a programme that matters to you, such as students and new graduates, seniors or fair-chance hiring.",
    points: ["Named on that programme", "Shared in our updates", "A story your customers will like"],
  },
  {
    icon: Users,
    title: "Advertising plus memberships",
    body: "Advertise with us and bring your own staff into the rotation: memberships for your employees and cover when they need time off.",
    points: ["Advertising included", "Memberships for your team", "Cover through the rotation"],
  },
];

export default function SponsorsPage() {
  return (
    <PageTransition>
      <Container className="pt-10 pb-16 sm:pt-16">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-14">
          <div>
            <Eyebrow>Sponsors and advertisers</Eyebrow>
            <h1 className="mt-5 font-display text-[clamp(2.4rem,5.5vw,4rem)] leading-[0.98] font-medium tracking-[-0.045em] text-balance">
              Grow your brand while you help people work.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-soft">
              Job Rotator connects people looking for work with the HR teams hiring them. Sponsor the platform,
              advertise to both, and bring your own team into the rotation.
            </p>

            <ul className="mt-10 flex flex-col gap-3">
              {OPTIONS.map((o) => (
                <li key={o.title} className="rounded-[1.5rem] border border-line bg-paper p-5 shadow-soft sm:p-6">
                  <div className="flex items-start gap-4">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-ink text-paper">
                      <o.icon aria-hidden className="size-5" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="font-display text-xl font-medium tracking-[-0.03em]">{o.title}</h2>
                      <p className="mt-1.5 leading-relaxed text-ink-soft">{o.body}</p>
                      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[15px] text-fg">
                        {o.points.map((p) => (
                          <li key={p} className="inline-flex items-center gap-1.5">
                            <BadgeCheck aria-hidden className="size-4 text-ink" />
                            {p}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <figure className="mt-10">
              <figcaption className="text-[14px] font-medium text-mute">How a sponsored placement could look</figcaption>
              <div aria-hidden className="mt-3 flex items-center gap-4 rounded-[1.25rem] border border-dashed border-line-strong bg-surface p-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-paper font-display text-lg font-medium text-ink shadow-soft">
                  YB
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="font-medium text-fg">Your brand</span>
                    <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[12px] font-medium text-accent-deep">Sponsored</span>
                  </span>
                  <span className="block text-[15px] text-ink-soft">Proud to support people getting back to work.</span>
                </span>
                <span className="hidden rounded-full border border-line-strong bg-paper px-3.5 py-1.5 text-[14px] font-medium text-ink sm:inline">
                  Learn more
                </span>
              </div>
            </figure>
          </div>

          <div className="lg:sticky lg:top-28 lg:self-start">
            <div className="overflow-hidden rounded-[1.75rem] border border-line bg-paper shadow-soft">
              <div className="relative aspect-[16/7]">
                <Image src={handshake} alt="" placeholder="blur" sizes="(min-width: 1024px) 560px, 100vw" className="absolute inset-0 size-full object-cover object-[60%_50%]" />
                <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/20 to-transparent" />
                <p className="absolute bottom-4 left-6 flex items-center gap-2 font-display text-xl font-medium tracking-[-0.03em] text-paper">
                  <Handshake aria-hidden className="size-5" />
                  Let us build it together
                </p>
              </div>
              <div className="p-6 sm:p-8">
                <p className="mb-6 text-ink-soft">
                  Every partnership is shaped around your goals. Tell us a little and we will get back to you.
                </p>
                <SponsorForm />
              </div>
            </div>
          </div>
        </div>
      </Container>
    </PageTransition>
  );
}
