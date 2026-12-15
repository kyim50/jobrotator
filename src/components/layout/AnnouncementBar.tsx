import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

/** Slim strip above the header for the most useful employer message. */
export function AnnouncementBar() {
  return (
    <div className="bg-ink text-paper">
      <div className="mx-auto flex h-10 w-full max-w-[1320px] items-center justify-center gap-3 px-5 text-[13px] sm:px-8">
        <span aria-hidden className="hidden size-1.5 animate-pulse-dot rounded-full bg-accent sm:block" />
        <p className="truncate text-white/80">
          <span className="hidden sm:inline">Seasonal and rotational staffing for Ontario employers.</span>
          <span className="sm:hidden">Staffing for Ontario employers.</span>
        </p>
        <Link
          href="/#employers-form"
          className="inline-flex shrink-0 items-center gap-1 font-medium text-accent underline-offset-4 hover:underline"
        >
          Request talent
          <ArrowUpRight aria-hidden className="size-3.5" />
        </Link>
      </div>
    </div>
  );
}
