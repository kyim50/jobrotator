import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { SPONSORED_PARTNER, type Partner } from "@/data/partners";
import { PartnerLogo } from "./PartnerLogo";

/**
 * A sponsored placement for the job board: clearly labelled, set apart from
 * real listings by its tinted background, and never ranked as a job.
 */
export function SponsoredCard({ partner = SPONSORED_PARTNER }: { partner?: Partner }) {
  return (
    <aside
      aria-label={`Sponsored by ${partner.name}`}
      className="relative overflow-hidden rounded-[1.4rem] border border-line p-5"
      style={{ background: `color-mix(in srgb, ${partner.color} 7%, white)` }}
    >
      <div className="flex items-center justify-between gap-3">
        <PartnerLogo partner={partner} size="sm" />
        <span className="rounded-full bg-paper px-2.5 py-0.5 text-[12px] font-medium text-ink-soft">Sponsored · Sample</span>
      </div>
      <p className="mt-3 text-[15px] leading-relaxed text-fg">{partner.tagline}</p>
      <Link
        href="/sponsors"
        className="mt-3 inline-flex items-center gap-1 text-[14px] font-medium underline-offset-4 hover:underline"
        style={{ color: partner.color }}
      >
        Learn more
        <ArrowUpRight aria-hidden className="size-3.5" />
      </Link>
    </aside>
  );
}
