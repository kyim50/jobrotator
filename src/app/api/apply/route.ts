import { fail, isSpam, ok } from "@/lib/api";
import { jobs } from "@/data/jobs";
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
  const cv = form.get("cv");
  const cvError = validateCv(cv instanceof File ? cv : null);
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
      cv: { name: (cv as File).name, bytes: (cv as File).size },
    }),
  );
  return ok(SUCCESS);
}
