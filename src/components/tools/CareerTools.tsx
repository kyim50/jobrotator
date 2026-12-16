"use client";

import { ArrowUpRight, FileText, Sparkles, type LucideIcon } from "lucide-react";
import dynamic from "next/dynamic";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Sheet } from "@/components/ui/dialog";

// Each tool loads only when it is opened.
const WorkStyleQuiz = dynamic(() => import("./WorkStyleQuiz").then((m) => m.WorkStyleQuiz), { ssr: false });
const CvBuilder = dynamic(() => import("./CvBuilder").then((m) => m.CvBuilder), { ssr: false });

type ToolId = "quiz" | "cv";

const TOOLS: { id: ToolId; icon: LucideIcon; title: string; body: string; meta: string; sheetTitle: string }[] = [
  {
    id: "quiz",
    icon: Sparkles,
    title: "Work style quiz",
    body: "Six quick questions to find the kind of work, schedule and location that suit you.",
    meta: "About 2 minutes",
    sheetTitle: "Work style quiz",
  },
  {
    id: "cv",
    icon: FileText,
    title: "CV builder",
    body: "Write a clean, one-page CV with a live preview, save it as a PDF, then use it to apply.",
    meta: "Saves as you type",
    sheetTitle: "CV builder",
  },
];

/** Career tools row on the job board. The open tool lives in the URL (?tool=quiz). */
export function CareerTools() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const open = params.get("tool") as ToolId | null;
  const active = TOOLS.find((t) => t.id === open) ?? null;

  function setTool(tool: ToolId | null) {
    const next = new URLSearchParams(params.toString());
    if (tool) next.set("tool", tool);
    else next.delete("tool");
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  return (
    <>
      <section aria-labelledby="tools-title" className="mt-6 max-lg:hidden sm:mt-10">
        <h2 id="tools-title" className="sr-only">
          Career tools
        </h2>
        <ul className="grid grid-cols-2 gap-2 sm:gap-3">
          {TOOLS.map((t) => (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => setTool(t.id)}
                aria-haspopup="dialog"
                data-spotlight
                className="group flex h-full w-full flex-col items-start gap-3 rounded-[1.25rem] bg-surface p-3.5 text-left transition-colors hover:bg-tint sm:flex-row sm:items-center sm:gap-4 sm:rounded-[1.5rem] sm:p-5"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-ink text-accent sm:size-14 sm:rounded-2xl">
                  <t.icon aria-hidden className="size-5 sm:size-6" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="font-display text-base font-medium tracking-[-0.03em] sm:text-lg">{t.title}</span>
                    <span className="hidden rounded-full border border-line-strong px-2 py-0.5 text-[11px] text-ink-soft sm:inline">{t.meta}</span>
                  </span>
                  <span className="mt-0.5 block text-[12px] text-ink-soft sm:hidden">{t.meta}</span>
                  <span className="mt-1 hidden text-[13px] leading-relaxed text-ink-soft sm:block">{t.body}</span>
                </span>
                <span
                  aria-hidden
                  className="hidden size-9 shrink-0 place-items-center rounded-full border border-ink/25 transition-[background-color,color,transform] duration-300 group-hover:rotate-45 group-hover:bg-ink group-hover:text-paper sm:grid"
                >
                  <ArrowUpRight className="size-4" />
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <Sheet
        open={Boolean(active)}
        onClose={() => setTool(null)}
        title={active?.sheetTitle ?? "Career tools"}
        contentKey={active?.id}
      >
        {active?.id === "quiz" && <WorkStyleQuiz />}
        {active?.id === "cv" && <CvBuilder />}
      </Sheet>
    </>
  );
}
