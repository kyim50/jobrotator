import { handleJsonForm } from "@/lib/api";
import { contactSchema } from "@/lib/schemas";

export function POST(request: Request) {
  return handleJsonForm(
    request,
    contactSchema,
    "contact",
    "Thanks for reaching out. We will get back to you soon.",
    (d) => ({
      subject: `New message from ${d.name}`,
      replyTo: d.email,
      fields: [
        ["Name", d.name],
        ["Email", d.email],
        ["Message", d.message],
      ],
    }),
  );
}
