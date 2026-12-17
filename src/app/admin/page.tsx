import type { Metadata } from "next";
import { AdminDashboard } from "@/components/platform/AdminDashboard";
import { PageTransition } from "@/components/ui/PageTransition";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false },
};

export default function AdminPage() {
  return (
    <PageTransition>
      <AdminDashboard />
    </PageTransition>
  );
}
