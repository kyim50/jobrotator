"use client";

import { Handshake } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/fields";
import { buyoutSchema, issues } from "@/lib/platform/schemas";
import { platform, usePlatform } from "@/lib/platform/store";
import type { Member, Opening } from "@/lib/platform/types";
import { Chip } from "./ui";

const STATUS_COPY = {
  offered: ["Buyout offered, waiting for an answer", "accent"],
  accepted: ["Hired permanently", "success"],
  paid: ["Hired permanently, startup money paid", "success"],
  declined: ["Chose to stay in the rotation", "outline"],
} as const;

/**
 * For employers, beside someone who said yes: buy out their Job Rotator
 * contract and hire them permanently. The buyout goes to the member as
 * startup money for the new job.
 */
export function BuyoutControl({ member, opening }: { member: Member; opening: Opening }) {
  const state = usePlatform();
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("1500");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  if (!state) return null;

  const existing = state.buyouts.find((b) => b.memberId === member.id && b.employerId === opening.employerId && b.status !== "declined")
    ?? state.buyouts.find((b) => b.memberId === member.id && b.employerId === opening.employerId);
  if (existing && existing.status !== "declined") {
    const [label, tone] = STATUS_COPY[existing.status];
    return <Chip tone={tone}>{label}</Chip>;
  }
  if (member.status === "hired") return null;

  function submit(e: FormEvent) {
    e.preventDefault();
    const parsed = buyoutSchema.safeParse({ amount: amount === "" ? undefined : Number(amount), message });
    if (!parsed.success) return setErrors(issues(parsed.error));
    platform.offerBuyout({
      memberId: member.id,
      employerId: opening.employerId,
      openingId: opening.id,
      role: opening.title.replace(/\s*\(.*\)$/, ""),
      amount: parsed.data.amount,
      message: parsed.data.message,
    });
    setOpen(false);
  }

  if (!open)
    return (
      <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
        <Handshake aria-hidden className="size-3.5" />
        Hire permanently
      </Button>
    );

  return (
    <form onSubmit={submit} noValidate className="mt-3 w-full animate-rise rounded-2xl bg-surface p-4">
      <p className="font-medium text-fg">Hire {member.name.split(" ")[0]} permanently</p>
      <p className="mt-1 text-[14px] text-ink-soft">
        Buy out their contract with Job Rotator. Every dollar is paid to them as startup money for the new job.
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-[10rem_1fr]">
        <Input label="Buyout (CAD)" type="number" min={0} inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} error={errors.amount} />
        <Textarea label="A note to them" optional rows={2} value={message} onChange={(e) => setMessage(e.target.value)} className="min-h-12" />
      </div>
      <div className="mt-3 flex gap-2">
        <Button type="submit" size="sm">
          Send the offer
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
