import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { SignInForm } from "@/components/auth/SignInForm";
import { PageTransition } from "@/components/ui/PageTransition";

export const metadata: Metadata = {
  title: "Sign in",
  description:
    "Sign in to your Job Rotator profile, your hiring dashboard or the admin view.",
  robots: { index: false },
};

export default function SignInPage() {
  return (
    <PageTransition>
      <AuthLayout>
        <Suspense
          fallback={
            <div className="h-[34rem] skeleton rounded-[1.5rem]" />
          }
        >
          <SignInForm />
        </Suspense>
      </AuthLayout>
    </PageTransition>
  );
}
