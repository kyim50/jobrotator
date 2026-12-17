import { Info } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { JobBoard } from "@/components/jobs/JobBoard";
import { AdvertiseButton } from "@/components/payments/AdvertiseButton";
import { CareerTools } from "@/components/tools/CareerTools";
import { Container, Eyebrow } from "@/components/ui/SectionHeading";
import { PageTransition } from "@/components/ui/PageTransition";

export const metadata: Metadata = {
  title: "Jobs",
  description:
    "Search open roles in tech, finance, culinary, hospitality, healthcare, administrative, construction and customer service.",
  alternates: { canonical: "/jobs" },
  openGraph: {
    title: "Jobs | Job Rotator",
    description: "Search open roles and apply in minutes.",
    url: "/jobs",
  },
};

function BoardSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-3">
      <div className="h-14 skeleton rounded-2xl" />
      <div className="h-12 skeleton rounded-xl" />
      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.25fr]">
        <div className="flex flex-col gap-3">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-32 skeleton rounded-[1.4rem]"
            />
          ))}
        </div>
        <div className="hidden h-[32rem] skeleton rounded-[1.5rem] lg:block" />
      </div>
    </div>
  );
}

export default function JobsPage() {
  return (
    <PageTransition>
      <Container className="relative pt-8 pb-16 sm:pt-16">
        <div
          aria-hidden
          className="dot-field inset-x-0 top-0 -z-10 h-80 [mask-image:radial-gradient(ellipse_60%_80%_at_70%_0%,#000_10%,transparent_75%)]"
        />
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Eyebrow>Job board</Eyebrow>
            <h1 className="mt-5 font-display text-[clamp(2.4rem,6vw,4.5rem)] leading-[0.98] font-medium tracking-[-0.045em]">
              Find your next role.
            </h1>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink-soft">
              Search roles, save the ones you like and apply in a few minutes.
            </p>
            <p className="mt-3 flex items-center gap-1.5 text-[14px] text-mute sm:hidden">
              <Info aria-hidden className="size-3.5" />
              Sample listings, for demonstration.
            </p>
          </div>
          <div className="hidden flex-col gap-3 sm:flex sm:flex-row sm:items-center lg:flex-col lg:items-end">
            <AdvertiseButton />
            <p className="inline-flex items-start gap-2 self-start rounded-2xl bg-surface px-4 py-3 text-sm text-ink-soft lg:max-w-xs lg:self-auto">
              <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-fg" />
              <span>
                <strong className="font-semibold text-fg">
                  Sample listings.
                </strong>{" "}
                These roles and companies are examples for demonstration.
              </span>
            </p>
          </div>
        </div>

        {/* On phones and tablets the listings come first and the tools follow them. */}
        <div className="flex flex-col">
          <div className="max-lg:order-last max-lg:mt-6">
            <Suspense
              fallback={
                <div className="mt-10 h-24 skeleton rounded-[1.5rem]" />
              }
            >
              <CareerTools />
            </Suspense>
          </div>

          <div className="mt-6 sm:mt-10">
            <Suspense fallback={<BoardSkeleton />}>
              <JobBoard />
            </Suspense>
          </div>
        </div>
      </Container>
    </PageTransition>
  );
}
