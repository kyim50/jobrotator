import { handleJsonForm } from "@/lib/api";
import { sponsorSchema } from "@/lib/schemas";

export function POST(request: Request) {
  return handleJsonForm(
    request,
    sponsorSchema,
    "sponsor",
    "Thank you. We will be in touch soon to talk about a partnership.",
    (d) => ({
      subject: `Sponsorship enquiry: ${d.company} (${d.interest})`,
      replyTo: d.email,
      fields: [
        ["Company", d.company],
        ["Contact", d.contactName],
        ["Email", d.email],
        ["Interested in", d.interest],
        ["Budget", d.budget ?? "Not given"],
        ["Message", d.message],
      ],
    }),
  );
}
