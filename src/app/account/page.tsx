import type { Metadata } from "next";
import { Suspense } from "react";
import { MemberDashboard } from "@/components/platform/MemberDashboard";
import { PlatformSkeleton } from "@/components/platform/PlatformShell";
import { PageTransition } from "@/components/ui/PageTransition";

export const metadata: Metadata = {
  title: "My profile",
  robots: { index: false },
};

export default function AccountPage() {
  return (
    <PageTransition>
      <Suspense fallback={<PlatformSkeleton role="member" />}>
        <MemberDashboard />
      </Suspense>
    </PageTransition>
  );
}
