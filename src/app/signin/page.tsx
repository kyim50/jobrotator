import type { Metadata } from "next";
import { SignInChooser } from "@/components/platform/SignInChooser";
import { Container, Eyebrow } from "@/components/ui/SectionHeading";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Job Rotator profile, your hiring dashboard or the admin view.",
  robots: { index: false },
};

export default function SignInPage() {
  return (
    <Container className="pt-10 pb-20 sm:pt-16">
      <Eyebrow>Sign in</Eyebrow>
      <h1 className="mt-5 max-w-3xl font-display text-[clamp(2.4rem,6vw,4.5rem)] leading-[0.98] font-medium tracking-[-0.045em]">
        Welcome back. Who are you today?
      </h1>
      <SignInChooser />
    </Container>
  );
}
