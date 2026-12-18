import { handleJsonForm } from "@/lib/api";
import { startupSchema } from "@/lib/schemas";

export function POST(request: Request) {
  return handleJsonForm(
    request,
    startupSchema,
    "startup",
    "Thank you. We will be in touch soon to talk about your business.",
    (d) => ({
      subject: `Startup help: ${d.business || d.name} (${d.need})`,
      replyTo: d.email,
      fields: [
        ["Name", d.name],
        ["Email", d.email],
        ["Business", d.business || "Not given"],
        ["Stage", d.stage],
        ["Needs help with", d.need],
        ["Message", d.message],
      ],
    }),
  );
}
