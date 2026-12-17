/**
 * Form notifications through Resend's REST API. With RESEND_API_KEY and
 * CONTACT_INBOX set, each submission is emailed to the inbox; without them,
 * submissions are only logged, so the site still works locally and in demos.
 */

type Attachment = { filename: string; content: string /* base64 */ };

export type Notification = {
  subject: string;
  /** Label and value pairs, rendered as a simple table. */
  fields: [string, string | number | undefined][];
  replyTo?: string;
  attachments?: Attachment[];
};

export function emailConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.CONTACT_INBOX);
}

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function render({ subject, fields }: Notification) {
  const rows = fields
    .filter(([, v]) => v !== undefined && v !== "")
    .map(
      ([k, v]) =>
        `<tr><td style="padding:8px 16px 8px 0;color:#6b6b6b;vertical-align:top;white-space:nowrap">${escape(k)}</td><td style="padding:8px 0;color:#1b3a9a;white-space:pre-wrap">${escape(String(v))}</td></tr>`,
    )
    .join("");
  const html = `<div style="font-family:Inter,Helvetica,Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px">
  <p style="margin:0 0 4px;font-size:13px;color:#8a5a00;font-weight:600;letter-spacing:.08em;text-transform:uppercase">Job Rotator website</p>
  <h1 style="margin:0 0 20px;font-size:22px;color:#1b3a9a">${escape(subject)}</h1>
  <table style="border-collapse:collapse;font-size:15px;line-height:1.5">${rows}</table>
</div>`;
  const text = fields
    .filter(([, v]) => v !== undefined && v !== "")
    .map(([k, v]) => `${k}: ${v}`)
    .join("\n");
  return { html, text };
}

/** Sends the notification. Returns false only when a configured send fails. */
export async function notify(n: Notification): Promise<boolean> {
  if (!emailConfigured()) return true;
  const { html, text } = render(n);
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM ?? "Job Rotator <onboarding@resend.dev>",
        to: [process.env.CONTACT_INBOX],
        subject: n.subject,
        html,
        text,
        reply_to: n.replyTo,
        attachments: n.attachments,
      }),
      cache: "no-store",
    });
    if (!res.ok) {
      console.error("[email] send failed", res.status, await res.text());
      return false;
    }
    return true;
  } catch (error) {
    console.error("[email] send failed", error);
    return false;
  }
}
