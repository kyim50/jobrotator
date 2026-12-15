import { handleJsonForm } from "@/lib/api";
import { talentRequestSchema } from "@/lib/schemas";

export function POST(request: Request) {
  return handleJsonForm(
    request,
    talentRequestSchema,
    "talent-request",
    "Request received. A recruiter will follow up to talk through the role.",
  );
}
