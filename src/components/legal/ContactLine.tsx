import Link from "next/link";
import { CONTACT } from "@/lib/site";

/** How to reach Job Rotator about privacy or terms: email if set, and always the contact form. */
export function ContactLine() {
  return (
    <p>
      Questions about this page? {CONTACT.email && (
        <>
          Email{" "}
          <a href={`mailto:${CONTACT.email}`} className="font-medium text-ink underline underline-offset-4">
            {CONTACT.email}
          </a>{" "}
          or{" "}
        </>
      )}
      <Link href="/#contact" className="font-medium text-ink underline underline-offset-4">
        send us a message
      </Link>
      .
    </p>
  );
}
