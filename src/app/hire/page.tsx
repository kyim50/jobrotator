import type { Metadata } from "next";
import { EmployerDashboard } from "@/components/platform/EmployerDashboard";
import { PageTransition } from "@/components/ui/PageTransition";

export const metadata: Metadata = {
  title: "Hire with the rotation",
  description:
    "Register your company, post openings and request cover. Job Rotator offers each opening to the best-matched person in line, then the next.",
  alternates: { canonical: "/hire" },
};

export default function HirePage() {
  return (
    <PageTransition>
      <EmployerDashboard />
    </PageTransition>
  );
}
