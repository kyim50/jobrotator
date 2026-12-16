import { fail } from "@/lib/api";
import { checkoutSchema, CURRENCY, getPlan } from "@/lib/plans";
import { getStripe } from "@/lib/stripe";
import { NextResponse } from "next/server";

/** Creates a Stripe Checkout session and returns its hosted URL. */
export async function POST(request: Request) {
  const stripe = getStripe();
  if (!stripe) return fail("Stripe test keys are not configured on this deployment.", 503);

  const parsed = checkoutSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail("Choose a package.", 422);
  const plan = getPlan(parsed.data.planId);
  const origin = new URL(request.url).origin;

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: CURRENCY.toLowerCase(),
            unit_amount: plan.price * 100,
            product_data: {
              name: `Job Rotator: ${plan.name}`,
              description: plan.blurb,
              // An online job advert is an electronically supplied service.
              tax_code: "txcd_10000000",
            },
          },
        },
      ],
      metadata: { planId: plan.id },
      success_url: `${origin}/?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/?checkout=cancelled`,
    });
    return NextResponse.json({ ok: true, url: session.url });
  } catch (error) {
    console.error("[stripe] session create failed", error);
    return fail("We could not start the checkout. Please try again.", 502);
  }
}
