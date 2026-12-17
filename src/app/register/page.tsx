import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { EmployerSignUpForm } from "@/components/auth/EmployerSignUpForm";
import { PageTransition } from "@/components/ui/PageTransition";

export const metadata: Metadata = {
  title: "Register your company",
  description:
    "Register your company with Job Rotator to post openings and get cover through the rotation.",
  alternates: { canonical: "/register" },
};

export default function RegisterPage() {
  return (
    <PageTransition>
      <AuthLayout
        panelTitle="Post it once. The rotation does the rest."
        points={[
          "Offered to the best-matched person in line, then the next",
          "Same-day cover when someone calls in sick",
          "Fair by design: names appear only when someone says yes",
        ]}
      >
        <EmployerSignUpForm />
      </AuthLayout>
    </PageTransition>
  );
}
