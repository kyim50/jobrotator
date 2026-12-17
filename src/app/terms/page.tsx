import type { Metadata } from "next";
import { ContactLine } from "@/components/legal/ContactLine";
import { LegalPage } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "The terms for using Job Rotator as a member, an employer or a sponsor.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Terms"
      title="Terms of Use"
      intro={
        <p>
          These terms explain how Job Rotator works and what we each agree to when you use it, whether you are a
          member looking for work, an employer hiring, or a sponsor. By creating an account you agree to them.
        </p>
      }
      sections={[
        {
          id: "accounts",
          title: "Your account",
          body: (
            <ul>
              <li>Give accurate information and keep it up to date.</li>
              <li>Keep your password private. You are responsible for activity on your account.</li>
              <li>One account per person or company.</li>
            </ul>
          ),
        },
        {
          id: "members",
          title: "For members",
          body: (
            <>
              <p>
                Memberships are billed monthly and you can change or cancel your plan at any time. Your plan never
                changes your place in line.
              </p>
              <p>
                You join the line for every opening that matches one of your skills. Places are set by skill match, then
                city, then who has waited longest. When it is your turn you have a set time to answer. Passing never
                counts against you.
              </p>
              <p>
                While you are on a placement you are contracted through Job Rotator for that placement, under the
                details you are shown when you accept it.
              </p>
            </>
          ),
        },
        {
          id: "employers",
          title: "For employers",
          body: (
            <ul>
              <li>Post accurate openings with real dates, pay and requirements.</li>
              <li>
                Follow employment and human rights law. Openings must not ask for, or exclude, people on protected
                grounds such as race, place of origin, religion, sex, age or disability.
              </li>
              <li>Use members&apos; contact details only for the placement they accepted.</li>
              <li>Pay for advertising packages and placements as agreed.</li>
            </ul>
          ),
        },
        {
          id: "buyouts",
          title: "Contract buyouts",
          body: (
            <p>
              An employer who wants to keep a member permanently can offer to buy out that member&apos;s contract with
              Job Rotator. The member may accept or decline. If they accept, the buyout is paid to the member as startup
              money for the new job, and Job Rotator administers the payment.
            </p>
          ),
        },
        {
          id: "sponsors",
          title: "Sponsors and advertising",
          body: (
            <p>
              Sponsored placements are always clearly labelled. Sponsors do not get access to members&apos; personal
              information and cannot change anyone&apos;s place in line.
            </p>
          ),
        },
        {
          id: "conduct",
          title: "Fair use",
          body: (
            <ul>
              <li>Do not upload false certificates or misleading information.</li>
              <li>Do not copy, scrape or misuse other people&apos;s information.</li>
              <li>Do not try to get around the rotation order.</li>
            </ul>
          ),
        },
        {
          id: "ending",
          title: "Ending an account",
          body: (
            <p>
              You can close your account at any time. We may suspend or close an account that breaks these terms, for
              example for false credentials or misuse of the platform.
            </p>
          ),
        },
        {
          id: "liability",
          title: "Our responsibility",
          body: (
            <p>
              We work hard to keep the platform accurate and available, but we cannot guarantee a particular number of
              offers or placements. Employers are responsible for their own workplaces and decisions.
            </p>
          ),
        },
        {
          id: "changes",
          title: "Changes and contact",
          body: (
            <>
              <p>We may update these terms. The date at the top shows the latest version, and we will tell members about important changes.</p>
              <ContactLine />
            </>
          ),
        },
      ]}
    />
  );
}
