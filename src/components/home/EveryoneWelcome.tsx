import {
  ArrowUpRight,
  GraduationCap,
  HandHeart,
  Layers,
  type LucideIcon,
  RefreshCw,
  Sunrise,
  Armchair,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Container, SectionHeading } from "@/components/ui/SectionHeading";

const GROUPS: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: GraduationCap,
    title: "Students and new graduates",
    body: "No experience yet? Cover roles two months at a time. Six placements can add up to a year of experience and six references.",
  },
  {
    icon: RefreshCw,
    title: "Plug out, plug in",
    body: "Need time for family, your health or a well-earned break? We cover your role while you are away, and it is still yours when you return.",
  },
  {
    icon: Armchair,
    title: "Seniors and retirees",
    body: "Flexible and part-time work that values decades of experience, at the pace you choose.",
  },
  {
    icon: HandHeart,
    title: "Volunteers",
    body: "Give your time to community roles and causes you care about, and build skills and references along the way.",
  },
  {
    icon: Sunrise,
    title: "Fair-chance candidates",
    body: "A past record does not decide your future. We welcome you and match you with employers open to fair-chance hiring.",
  },
  {
    icon: Layers,
    title: "More than one skill",
    body: "Your profile lists a primary, second and third skill. If one door is closed, we place you through the next.",
  },
];

/** Who Job Rotator is for: everyone at every stage, not only the obvious candidate. */
export function EveryoneWelcome() {
  return (
    <section aria-labelledby="welcome-title" className="py-24 sm:py-32">
      <Container>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            id="welcome-title"
            eyebrow="Everyone welcome"
            index="03"
            title="Multiple talents. Multiple opportunities."
            intro="Most agencies match one person to one job. Job Rotator matches every talent you have to every opportunity that fits, at every stage of life."
          />
          <div className="flex flex-wrap gap-2 self-start lg:self-auto">
            <Button href="/join">
              Create your profile
              <ArrowUpRight aria-hidden className="size-4" />
            </Button>
            <Button href="/jobs" variant="outline">
              Browse every field
              <ArrowUpRight aria-hidden className="size-4" />
            </Button>
          </div>
        </div>

        <ul className="mt-10 grid gap-3 sm:mt-14 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {GROUPS.map((g) => (
            <li key={g.title} data-spotlight="" className="relative rounded-[1.5rem] bg-surface p-6 sm:p-7">
              <span className="grid size-11 place-items-center rounded-full bg-ink text-paper">
                <g.icon aria-hidden className="size-5" />
              </span>
              <h3 className="mt-5 font-display text-xl font-medium tracking-[-0.03em]">{g.title}</h3>
              <p className="mt-2 leading-relaxed text-ink-soft">{g.body}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
