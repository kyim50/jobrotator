import { fail } from "@/lib/api";
import { getStripe } from "@/lib/stripe";
import { NextResponse } from "next/server";

/** Confirms a finished Checkout session on the server, so the UI never trusts the URL alone. */
export async function GET(request: Request) {
  const stripe = getStripe();
  if (!stripe) return fail("Stripe is not configured.", 503);
  const id = new URL(request.url).searchParams.get("id");
  if (!id || !id.startsWith("cs_")) return fail("Missing session.", 400);
  try {
    const session = await stripe.checkout.sessions.retrieve(id);
    return NextResponse.json({
      ok: true,
      paid: session.payment_status === "paid",
      amount: (session.amount_total ?? 0) / 100,
      currency: session.currency?.toUpperCase(),
    });
  } catch {
    return fail("We could not find that payment.", 404);
  }
}
