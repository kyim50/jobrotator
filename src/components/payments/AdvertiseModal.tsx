"use client";

import { PayPalButtons, PayPalScriptProvider } from "@paypal/react-paypal-js";
import { Check, CircleAlert, CircleCheck, CreditCard, FlaskConical, LoaderCircle, Lock } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/dialog";
import { cn } from "@/lib/format";
import { CURRENCY, PLANS, type PlanId } from "@/lib/plans";

const PAYPAL_CLIENT_ID = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID;

type Status =
  | { kind: "idle" }
  | { kind: "redirecting" }
  | { kind: "error"; message: string }
  | { kind: "paid"; provider: "PayPal" };

async function postJson<T>(url: string, body: unknown): Promise<T & { ok: boolean; message?: string }> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return res.json();
}

export function AdvertiseModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Advertise a role"
      description="Demo checkout in test mode. No real money is charged."
    >
      {open && <Checkout onDone={onClose} />}
    </Modal>
  );
}

function Checkout({ onDone }: { onDone: () => void }) {
  const [planId, setPlanId] = useState<PlanId>("featured");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const plan = PLANS.find((p) => p.id === planId)!;

  async function payWithStripe() {
    setStatus({ kind: "redirecting" });
    try {
      const data = await postJson<{ url?: string }>("/api/checkout/stripe", { planId });
      if (!data.ok || !data.url) throw new Error(data.message);
      window.location.assign(data.url);
    } catch (error) {
      setStatus({ kind: "error", message: (error as Error).message || "Could not start checkout." });
    }
  }

  if (status.kind === "paid") {
    return (
      <div role="status" className="flex flex-col items-center py-6 text-center">
        <span className="grid size-16 animate-pop place-items-center rounded-full bg-ink text-paper">
          <CircleCheck aria-hidden className="size-8" />
        </span>
        <h3 className="mt-6 font-display text-2xl font-medium tracking-[-0.03em]">Payment complete</h3>
        <p className="mt-2 max-w-sm leading-relaxed text-ink-soft">
          {plan.name}, ${plan.price} {CURRENCY}, paid with {status.provider} in sandbox mode. In a live
          system, your listing would go up now.
        </p>
        <Button onClick={onDone} className="mt-8" autoFocus>
          Done
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <fieldset>
        <legend className="text-sm font-medium">Choose a package</legend>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {PLANS.map((p) => {
            const picked = p.id === planId;
            return (
              <label
                key={p.id}
                className={cn(
                  "relative flex cursor-pointer flex-col rounded-2xl border p-4 transition-[border-color,background-color] duration-200 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-ink/10",
                  picked ? "border-ink bg-tint" : "border-line hover:border-line-strong",
                )}
              >
                <input
                  type="radio"
                  name="plan"
                  value={p.id}
                  checked={picked}
                  onChange={() => setPlanId(p.id)}
                  className="sr-only"
                />
                <span className="flex items-start justify-between gap-3">
                  <span className="font-medium">{p.name}</span>
                  <span
                    aria-hidden
                    className={cn(
                      "grid size-5 place-items-center rounded-full border transition-colors",
                      picked ? "border-ink bg-ink text-paper" : "border-line-strong",
                    )}
                  >
                    {picked && <Check className="size-3" />}
                  </span>
                </span>
                <span className="mt-2 font-display text-3xl font-medium tracking-[-0.04em]">
                  ${p.price}
                  <span className="ml-1 text-sm font-normal tracking-normal text-ink-soft">{CURRENCY}</span>
                </span>
                <span className="mt-1 text-[13px] text-ink-soft">{p.blurb}</span>
                <ul className="mt-3 space-y-1 text-[13px]">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <Check aria-hidden className="size-3.5 text-ink-soft" />
                      {f}
                    </li>
                  ))}
                </ul>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="flex flex-col gap-3">
        <Button
          size="lg"
          onClick={payWithStripe}
          disabled={status.kind === "redirecting"}
          aria-busy={status.kind === "redirecting"}
          className="w-full"
        >
          {status.kind === "redirecting" ? (
            <LoaderCircle aria-hidden className="size-4 animate-spin" />
          ) : (
            <CreditCard aria-hidden className="size-4" />
          )}
          {status.kind === "redirecting" ? "Opening Stripe Checkout" : `Pay $${plan.price} with card`}
        </Button>

        <div className="flex items-center gap-3 text-xs text-mute" aria-hidden>
          <span className="h-px flex-1 bg-line" />
          or
          <span className="h-px flex-1 bg-line" />
        </div>

        {PAYPAL_CLIENT_ID ? (
          <div className="min-h-[48px]">
            <PayPalScriptProvider options={{ clientId: PAYPAL_CLIENT_ID, currency: CURRENCY, intent: "capture" }}>
              <PayPalButtons
                forceReRender={[planId]}
                style={{ layout: "horizontal", shape: "pill", color: "black", label: "pay", height: 48, tagline: false }}
                createOrder={async () => {
                  const data = await postJson<{ id?: string }>("/api/checkout/paypal/order", {
                    planId,
                  });
                  if (!data.ok || !data.id) throw new Error(data.message ?? "Could not start PayPal.");
                  return data.id;
                }}
                onApprove={async ({ orderID }) => {
                  const data = await postJson("/api/checkout/paypal/capture", { orderId: orderID });
                  if (data.ok) setStatus({ kind: "paid", provider: "PayPal" });
                  else setStatus({ kind: "error", message: data.message ?? "PayPal did not complete." });
                }}
                onError={() => setStatus({ kind: "error", message: "PayPal could not complete the payment." })}
              />
            </PayPalScriptProvider>
          </div>
        ) : (
          <p className="rounded-full border border-dashed border-line-strong px-4 py-3 text-center text-sm text-ink-soft">
            PayPal sandbox is not configured on this deployment.
          </p>
        )}
      </div>

      <div aria-live="polite">
        {status.kind === "error" && (
          <p className="flex items-start gap-2 rounded-xl bg-[#fdecea] px-3.5 py-3 text-sm font-medium text-danger">
            <CircleAlert aria-hidden className="mt-px size-4 shrink-0" />
            {status.message}
          </p>
        )}
      </div>

      <div className="flex gap-3 rounded-2xl bg-surface p-4 text-[13px] leading-relaxed text-ink-soft">
        <FlaskConical aria-hidden className="mt-0.5 size-4 shrink-0 text-ink" />
        <p>
          <strong className="font-medium text-ink">Test mode.</strong> For card, use{" "}
          <span className="font-mono text-ink">4242 4242 4242 4242</span> with any future date and any
          CVC. For PayPal, sign in with a sandbox buyer account.
          <span className="mt-1 flex items-center gap-1.5 text-mute">
            <Lock aria-hidden className="size-3" /> Card details are handled by Stripe and PayPal, never by
            this site.
          </span>
        </p>
      </div>
    </div>
  );
}
