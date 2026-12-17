import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import chef from "@/assets/bubble-chef.jpg";
import workers from "@/assets/bubble-crew.jpg";
import team from "@/assets/bubble-front-desk.jpg";
import colleagues from "@/assets/bubble-office.jpg";
import type { Category } from "@/data/jobs";
import { cn } from "@/lib/format";

type Bubble = {
  src: StaticImageData;
  tag: Category;
  place: string;
  size: string;
  tagSide: "left" | "right";
  delay: number;
};

const BUBBLES: Bubble[] = [
  { src: chef, tag: "Culinary", place: "left-[3%] top-[6%]", size: "size-20", tagSide: "right", delay: 0 },
  { src: workers, tag: "Construction", place: "left-[9%] top-[52%]", size: "size-16", tagSide: "right", delay: 1.4 },
  { src: colleagues, tag: "Finance", place: "right-[4%] top-[10%]", size: "size-[4.5rem]", tagSide: "left", delay: 0.7 },
  { src: team, tag: "Administrative", place: "right-[10%] top-[58%]", size: "size-16", tagSide: "left", delay: 2.1 },
];

/**
 * Portrait bubbles that drift in the white space beside the headline on wide
 * screens. Each one opens its niche on the job board.
 */
export function HeroBubbles() {
  return (
    <nav aria-label="Browse by field" className="pointer-events-none absolute inset-x-0 top-0 z-10 hidden h-[26rem] xl:block">
      {BUBBLES.map((b, i) => (
        <div
          key={b.tag}
          className={cn("absolute animate-pop", b.place)}
          style={{ animationDelay: `${600 + i * 150}ms` }}
        >
          <Link
            href={`/jobs?category=${encodeURIComponent(b.tag)}`}
            aria-label={`Browse ${b.tag} jobs`}
            className="group pointer-events-auto flex animate-drift items-center gap-2 rounded-full hover:[animation-play-state:paused] focus-visible:[animation-play-state:paused]"
            style={{ animationDelay: `${-b.delay}s` }}
          >
            {b.tagSide === "left" && <Tag text={b.tag} />}
            <div className={cn("relative overflow-hidden rounded-full border-[3px] border-paper shadow-[0_12px_30px_-12px_rgb(0_0_0/0.35)] transition-transform duration-300 group-hover:scale-110", b.size)}>
              <Image src={b.src} alt="" fill sizes="80px" className="object-cover" />
            </div>
            {b.tagSide === "right" && <Tag text={b.tag} />}
          </Link>
        </div>
      ))}
    </nav>
  );
}

function Tag({ text }: { text: string }) {
  return (
    <span aria-hidden className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-2.5 py-1 text-[13px] font-medium text-ink shadow-[0_8px_20px_-14px_rgb(0_0_0/0.4)] transition-colors group-hover:border-ink group-hover:bg-ink group-hover:text-paper">
      <span className="size-1.5 rounded-full bg-accent" />
      {text}
    </span>
  );
}
