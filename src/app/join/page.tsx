import { Check } from "lucide-react";
import type { Metadata } from "next";
import { JoinWizard } from "@/components/platform/JoinWizard";
import { Container, Eyebrow } from "@/components/ui/SectionHeading";

export const metadata: Metadata = {
  title: "Create your profile",
  description:
    "Join Job Rotator with up to three skills and see your place in line for every opening that fits. Multiple talents, multiple opportunities.",
  alternates: { canonical: "/join" },
};

const POINTS = [
  "Up to three skills, so more doors open for you",
  "See your exact place in line for every opening",
  "Offers come to you in order. No favourites, no waiting by the phone",
  "Cover roles build experience and references, two months at a time",
];

export default function JoinPage() {
  return (
    <Container className="pt-10 pb-20 sm:pt-16">
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Eyebrow>Create your profile</Eyebrow>
          <h1 className="mt-5 font-display text-[clamp(2.4rem,5.5vw,4rem)] leading-[0.98] font-medium tracking-[-0.045em]">
            Multiple talents. Multiple opportunities.
          </h1>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-ink-soft">
            Tell us what you can do and when you can work. We put you in line for everything that fits.
          </p>
          <ul className="mt-8 flex flex-col gap-3">
            {POINTS.map((p) => (
              <li key={p} className="flex items-start gap-3 text-ink">
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-ink text-paper">
                  <Check aria-hidden className="size-3.5" strokeWidth={3} />
                </span>
                {p}
              </li>
            ))}
          </ul>
        </div>
        <JoinWizard />
      </div>
    </Container>
  );
}
