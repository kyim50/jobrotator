"use client";

import { ArrowUpRight, FileText, Sparkles, type LucideIcon } from "lucide-react";
import dynamic from "next/dynamic";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Sheet } from "@/components/ui/dialog";

// Each tool loads only when it is opened.
const WorkStyleQuiz = dynamic(() => import("./WorkStyleQuiz").then((m) => m.WorkStyleQuiz), { ssr: false });
const CvBuilder = dynamic(() => import("./CvBuilder").then((m) => m.CvBuilder), { ssr: false });

type ToolId = "quiz" | "cv";

const TOOLS: { id: ToolId; icon: LucideIcon; title: string; prompt: string; body: string; meta: string; sheetTitle: string }[] = [
  {
    id: "quiz",
    icon: Sparkles,
    title: "Take the work style quiz",
    prompt: "Not sure what fits you?",
    body: "Six quick questions to find the kind of work, schedule and location that suit you.",
    meta: "2 min",
    sheetTitle: "Work style quiz",
  },
  {
    id: "cv",
    icon: FileText,
    title: "Build your CV",
    prompt: "Need a CV to apply?",
    body: "Write a clean, one-page CV with a live preview, save it as a PDF, then use it to apply.",
    meta: "Free",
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
      <nav aria-label="Career tools" className="hidden flex-col gap-2 lg:flex">
        {TOOLS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTool(t.id)}
            aria-haspopup="dialog"
            className="group flex w-full items-center gap-3.5 rounded-2xl border border-line bg-paper p-3 pr-4 text-left transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-ink hover:shadow-[0_16px_34px_-26px_rgb(27_58_154/0.6)]"
          >
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-ink text-accent">
              <t.icon aria-hidden className="size-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] text-mute">{t.prompt}</span>
              <span className="block font-medium text-fg">{t.title}</span>
            </span>
            <span className="text-[13px] text-mute">{t.meta}</span>
            <ArrowUpRight aria-hidden className="size-4 text-ink transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        ))}
      </nav>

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
