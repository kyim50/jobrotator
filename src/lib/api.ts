import { NextResponse } from "next/server";
import type { z } from "zod";
import { notify, type Notification } from "./email";
import { HONEYPOT_FIELD, toFieldErrors } from "./schemas";

export type ApiResult =
  | { ok: true; message: string }
  | { ok: false; message: string; errors?: Record<string, string | undefined> };

export function ok(message: string) {
  return NextResponse.json<ApiResult>({ ok: true, message });
}

export function fail(message: string, status = 400, errors?: Record<string, string | undefined>) {
  return NextResponse.json<ApiResult>({ ok: false, message, errors }, { status });
}

/** True when the hidden honeypot field was filled in, which only bots do. */
export function isSpam(data: Record<string, unknown>) {
  const value = data[HONEYPOT_FIELD];
  return typeof value === "string" && value.trim().length > 0;
}

/**
 * Shared handler for the JSON form endpoints: parse, drop spam quietly,
 * validate again on the server, log, and answer with JSON.
 */
export async function handleJsonForm<S extends z.ZodType>(
  request: Request,
  schema: S,
  label: string,
  successMessage: string,
  /** Turns the validated data into an email for the team's inbox. */
  toEmail?: (data: z.infer<S>) => Notification,
) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return fail("We could not read that request.");
  }
  if (isSpam(body)) return ok(successMessage);

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return fail("Please check the highlighted fields.", 422, toFieldErrors(parsed.error));
  }
  const data = { ...(parsed.data as Record<string, unknown>) };
  delete data[HONEYPOT_FIELD];
  console.info(`[${label}]`, JSON.stringify(data));
  if (toEmail && !(await notify(toEmail(parsed.data)))) {
    return fail("We could not send that just now. Please try again in a moment.", 502);
  }
  return ok(successMessage);
}
