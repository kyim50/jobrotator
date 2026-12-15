import { fail } from "@/lib/api";
import { paypalConfigured, paypalFetch } from "@/lib/paypal";
import { NextResponse } from "next/server";
import { z } from "zod";

const captureSchema = z.object({ orderId: z.string().regex(/^[A-Z0-9]{10,30}$/) });

/** Captures an approved PayPal order and reports whether the money moved. */
export async function POST(request: Request) {
  if (!paypalConfigured()) return fail("PayPal is not configured.", 503);
  const parsed = captureSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail("Missing order.", 422);
  try {
    const result = await paypalFetch<{ status: string }>(
      `/v2/checkout/orders/${parsed.data.orderId}/capture`,
    );
    return NextResponse.json({ ok: result.status === "COMPLETED", status: result.status });
  } catch (error) {
    console.error("[paypal] capture failed", error);
    return fail("We could not complete the PayPal payment.", 502);
  }
}
