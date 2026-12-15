import Image, { type StaticImageData } from "next/image";
import chef from "@/assets/bubble-chef.jpg";
import workers from "@/assets/bubble-crew.jpg";
import team from "@/assets/bubble-front-desk.jpg";
import colleagues from "@/assets/bubble-office.jpg";
import { cn } from "@/lib/format";

type Bubble = {
  src: StaticImageData;
  tag: string;
  place: string;
  size: string;
  tagSide: "left" | "right";
  delay: number;
};

const BUBBLES: Bubble[] = [
  { src: chef, tag: "Line Cook", place: "left-[3%] top-[6%]", size: "size-20", tagSide: "right", delay: 0 },
  { src: workers, tag: "Site Crew", place: "left-[9%] top-[52%]", size: "size-16", tagSide: "right", delay: 1.4 },
  { src: colleagues, tag: "Office Admin", place: "right-[4%] top-[10%]", size: "size-[4.5rem]", tagSide: "left", delay: 0.7 },
  { src: team, tag: "Front Desk", place: "right-[10%] top-[58%]", size: "size-16", tagSide: "left", delay: 2.1 },
];

/**
 * Small portrait bubbles that drift in the white space beside the headline
 * on wide screens. Purely decorative.
 */
export function HeroBubbles() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 hidden h-[26rem] xl:block">
      {BUBBLES.map((b, i) => (
        <div
          key={b.tag}
          className={cn("absolute animate-pop", b.place)}
          style={{ animationDelay: `${600 + i * 150}ms` }}
        >
          <div className="flex animate-drift items-center gap-2" style={{ animationDelay: `${-b.delay}s` }}>
            {b.tagSide === "left" && <Tag text={b.tag} />}
            <div className={cn("relative overflow-hidden rounded-full border-[3px] border-paper shadow-[0_12px_30px_-12px_rgb(0_0_0/0.35)]", b.size)}>
              <Image src={b.src} alt="" fill sizes="80px" className="object-cover" />
            </div>
            {b.tagSide === "right" && <Tag text={b.tag} />}
          </div>
        </div>
      ))}
    </div>
  );
}

function Tag({ text }: { text: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-2.5 py-1 text-[12px] font-medium text-ink shadow-[0_8px_20px_-14px_rgb(0_0_0/0.4)]">
      <span className="size-1.5 rounded-full bg-accent" />
      {text}
    </span>
  );
}
