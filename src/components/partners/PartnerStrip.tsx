import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { PARTNERS } from "@/data/partners";
import { Container } from "@/components/ui/SectionHeading";
import { PartnerLogo } from "./PartnerLogo";

/** Home page logo wall of partners. The partners shown are samples. */
export function PartnerStrip() {
  return (
    <section aria-labelledby="partners-title" className="pt-16 sm:pt-20">
      <Container>
        <div className="border-y border-line py-8">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
            <h2 id="partners-title" className="font-display text-lg font-medium tracking-[-0.02em]">
              Supported by partners who believe in fair work
            </h2>
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px] text-mute">
              <span className="rounded-full bg-surface px-2.5 py-0.5">Sample partners</span>
              <Link href="/sponsors" className="inline-flex items-center gap-1 font-medium text-ink underline-offset-4 hover:underline">
                Become a partner
                <ArrowUpRight aria-hidden className="size-3.5" />
              </Link>
            </p>
          </div>
          <ul className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-4 sm:gap-x-10 xl:justify-between">
            {PARTNERS.map((p) => (
              <li key={p.id}>
                <PartnerLogo partner={p} size="sm" mono />
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
