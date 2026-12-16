import { fail, isSpam, ok } from "@/lib/api";
import { jobs } from "@/data/jobs";
import { cvSchema } from "@/lib/cv";
import { notify } from "@/lib/email";
import { applySchema, toFieldErrors, validateCv } from "@/lib/schemas";

const SUCCESS = "Application sent. We will be in touch if your profile is a match.";

export async function POST(request: Request) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail("We could not read that request.");
  }

  const fields: Record<string, unknown> = {};
  for (const [key, value] of form.entries()) {
    if (typeof value === "string") fields[key] = value;
  }
  if (isSpam(fields)) return ok(SUCCESS);

  const parsed = applySchema.safeParse(fields);
  const errors = parsed.success ? {} : toFieldErrors(parsed.error);
  // The CV is either an uploaded file or one made in the CV builder.
  let cvSummary: Record<string, unknown> = {};
  let cvAttachment: { filename: string; content: string } | undefined;
  let cvLine = "";
  let cvError: string | null = null;
  if (form.get("cvSource") === "builder") {
    let built: unknown = null;
    try {
      built = JSON.parse(String(form.get("builtCv") ?? ""));
    } catch {
      // handled below
    }
    const cv = cvSchema.safeParse(built);
    if (cv.success) {
      cvSummary = { builtWith: "cv-builder", name: cv.data.name, roles: cv.data.experience.length };
      const roles = cv.data.experience.filter((x) => x.role).map((x) => `${x.role}${x.company ? ` at ${x.company}` : ""}`);
      cvLine = `Built with the CV builder. ${cv.data.headline || ""}${roles.length ? ` Experience: ${roles.join("; ")}.` : ""}`.trim();
    }
    else cvError = "Your built CV could not be read. Please open the CV builder and check it.";
  } else {
    const cv = form.get("cv");
    cvError = validateCv(cv instanceof File ? cv : null);
    if (!cvError) {
      const file = cv as File;
      cvSummary = { file: file.name, bytes: file.size };
      cvAttachment = { filename: file.name, content: Buffer.from(await file.arrayBuffer()).toString("base64") };
      cvLine = `Attached: ${file.name}`;
    }
  }
  if (cvError) errors.cv = cvError;

  if (!parsed.success || cvError) {
    return fail("Please check the highlighted fields.", 422, errors);
  }

  const job = jobs.find((j) => j.id === parsed.data.jobId);
  if (!job) return fail("That job is no longer available.", 404);

  const { name, email, phone, coverNote } = parsed.data;
  console.info(
    "[apply]",
    JSON.stringify({
      name,
      email,
      phone,
      coverNote,
      job: `${job.title} (${job.id})`,
      cv: cvSummary,
    }),
  );
  const sent = await notify({
    subject: `Application: ${job.title} from ${name}`,
    replyTo: email,
    fields: [
      ["Role", `${job.title}, ${job.company} (${job.location})`],
      ["Name", name],
      ["Email", email],
      ["Phone", phone],
      ["Cover note", coverNote],
      ["CV", cvLine],
    ],
    attachments: cvAttachment ? [cvAttachment] : undefined,
  });
  if (!sent) return fail("We could not send your application just now. Please try again in a moment.", 502);
  return ok(SUCCESS);
}
