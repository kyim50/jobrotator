import { fail } from "@/lib/api";
import { paypalConfigured, paypalFetch } from "@/lib/paypal";
import { checkoutSchema, CURRENCY, getPlan } from "@/lib/plans";
import { NextResponse } from "next/server";

/** Creates a PayPal order on the server, so the price cannot be changed in the browser. */
export async function POST(request: Request) {
  if (!paypalConfigured()) return fail("PayPal sandbox keys are not configured on this deployment.", 503);
  const parsed = checkoutSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail("Choose a package.", 422);
  const plan = getPlan(parsed.data.planId);
  try {
    const order = await paypalFetch<{ id: string }>("/v2/checkout/orders", {
      intent: "CAPTURE",
      purchase_units: [
        {
          description: `Job Rotator: ${plan.name}`,
          custom_id: plan.id,
          amount: { currency_code: CURRENCY, value: plan.price.toFixed(2) },
        },
      ],
    });
    return NextResponse.json({ ok: true, id: order.id });
  } catch (error) {
    console.error("[paypal] order create failed", error);
    return fail("We could not start the PayPal checkout.", 502);
  }
}
