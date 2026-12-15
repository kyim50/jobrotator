import { handleJsonForm } from "@/lib/api";
import { subscribeSchema } from "@/lib/schemas";

export function POST(request: Request) {
  return handleJsonForm(
    request,
    subscribeSchema,
    "subscribe",
    "You are on the list. New roles will land in your inbox.",
  );
}
