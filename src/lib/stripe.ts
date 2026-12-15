import Stripe from "stripe";

let client: Stripe | null = null;

/** Lazily created so builds without keys still succeed. */
export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  client ??= new Stripe(key);
  return client;
}
