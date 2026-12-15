import { handleJsonForm } from "@/lib/api";
import { contactSchema } from "@/lib/schemas";

export function POST(request: Request) {
  return handleJsonForm(
    request,
    contactSchema,
    "contact",
    "Thanks for reaching out. We will get back to you soon.",
  );
}
