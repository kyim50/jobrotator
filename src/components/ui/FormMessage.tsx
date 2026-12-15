import { CircleAlert, CircleCheck } from "lucide-react";
import type { FormStatus } from "@/lib/useFormSubmit";
import { cn } from "@/lib/format";

/** Polite live region announcing the result of a form submit. */
export function FormMessage({
  status,
  message,
  tone = "light",
}: {
  status: FormStatus;
  message: string;
  tone?: "light" | "dark";
}) {
  const show = (status === "success" || status === "error") && message;
  const success = status === "success";
  return (
    <div aria-live="polite" role="status" className="min-h-0">
      {show && (
        <p
          className={cn(
            "flex items-start gap-2 rounded-xl px-3.5 py-3 text-sm font-medium",
            success
              ? tone === "dark"
                ? "bg-white/10 text-paper"
                : "bg-[#e6f4ec] text-success"
              : tone === "dark"
                ? "bg-[#ffb4a8]/15 text-[#ffcdc4]"
                : "bg-[#fdecea] text-danger",
          )}
        >
          {success ? (
            <CircleCheck aria-hidden className="mt-px size-4 shrink-0 animate-pop" />
          ) : (
            <CircleAlert aria-hidden className="mt-px size-4 shrink-0" />
          )}
          {message}
        </p>
      )}
    </div>
  );
}
