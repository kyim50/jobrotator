import { handleJsonForm } from "@/lib/api";
import { talentRequestSchema } from "@/lib/schemas";

export function POST(request: Request) {
  return handleJsonForm(
    request,
    talentRequestSchema,
    "talent-request",
    "Request received. A recruiter will follow up to talk through the role.",
    (d) => ({
      subject: `Talent request: ${d.headcount} × ${d.role} for ${d.company}`,
      replyTo: d.email,
      fields: [
        ["Company", d.company],
        ["Contact", d.contactName],
        ["Email", d.email],
        ["Role needed", d.role],
        ["Headcount", d.headcount],
        ["Notes", d.message],
      ],
    }),
  );
}
