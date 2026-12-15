"use client";

import { Megaphone } from "lucide-react";
import dynamic from "next/dynamic";
import { useState } from "react";
import { Button } from "@/components/ui/Button";

// The PayPal SDK is only needed once someone opens checkout.
const AdvertiseModal = dynamic(() => import("./AdvertiseModal").then((m) => m.AdvertiseModal), {
  ssr: false,
});

export function AdvertiseButton({
  variant = "outline",
  className,
  label = "Advertise a role",
  size = "md",
}: {
  variant?: "primary" | "outline";
  size?: "sm" | "md";
  className?: string;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant={variant} size={size} onClick={() => setOpen(true)} aria-haspopup="dialog" className={className}>
        <Megaphone aria-hidden className="size-4" />
        {label}
      </Button>
      {open && <AdvertiseModal open={open} onClose={() => setOpen(false)} />}
    </>
  );
}
