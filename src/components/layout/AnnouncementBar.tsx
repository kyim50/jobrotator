import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

/** Slim strip above the header for the most useful employer message. */
export function AnnouncementBar() {
  return (
    <div className="bg-ink text-paper">
      <div className="mx-auto flex h-10 w-full max-w-[1320px] items-center justify-center gap-3 px-5 text-[14px] sm:px-8">
        <p className="truncate text-white/80">
          <span className="hidden sm:inline">Permanent, temporary and rotational staffing for growing teams.</span>
          <span className="sm:hidden">Staffing for growing teams.</span>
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
