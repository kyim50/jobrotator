import type { Metadata } from "next";
import { Suspense } from "react";
import { MemberDashboard } from "@/components/platform/MemberDashboard";

export const metadata: Metadata = {
  title: "My profile",
  robots: { index: false },
};

export default function AccountPage() {
  return (
    <Suspense fallback={null}>
      <MemberDashboard />
    </Suspense>
  );
}
