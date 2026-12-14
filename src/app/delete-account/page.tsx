import type { Metadata } from "next";
import Link from "next/link";
import LegalPage, { type LegalSection } from "@/components/Legal/LegalPage";
import { LEGAL_ENTITY } from "@/data/content";

const TITLE = "Delete your account | Qura Insure";
const DESCRIPTION =
  "How to delete your Qura Insure mobile app account, in the app or without it, and what data we delete and keep.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/delete-account" },
  openGraph: { type: "website", url: "/delete-account", title: TITLE, description: DESCRIPTION },
};

/** Days within which an emailed deletion request is completed. */
const DELETION_DAYS = 30;
const SUBJECT = "Delete my Qura Insure account";

const email = LEGAL_ENTITY.supportEmail;

const SECTIONS: LegalSection[] = [
  {
    id: "in-the-app",
    title: "Delete it in the app",
    body: (
      <p>
        Open Qura Insure, go to <strong>More → Security → Delete account</strong>, and confirm.
      </p>
    ),
  },
  {
    id: "without-the-app",
    title: "Delete it without the app",
    body: (
      <>
        <p>
          {email ? (
            <>
              Email <a href={`mailto:${email}?subject=${encodeURIComponent(SUBJECT)}`}>{email}</a>
            </>
          ) : (
            <>
              Contact us through the <Link href="/#contact">enquiry form</Link> on our website
            </>
          )}{" "}
          with the subject &quot;{SUBJECT}&quot;. Include your registered name, and the email or mobile number on your account.
        </p>
        <p>
          We may contact you to confirm it is you. We will complete your request within {DELETION_DAYS} days.
        </p>
      </>
    ),
  },
  {
    id: "what-we-delete",
    title: "What we delete",
    body: (
      <p>
        Your name, email, mobile number, address, photo, password, date of birth, PAN, Aadhaar, income, occupation, family members,
        saved vehicles and home, notifications and ID documents.
      </p>
    ),
  },
  {
    id: "what-we-keep",
    title: "What we keep",
    body: (
      <>
        <p>
          Policy, claim and payment records, requests to your advisor, and their documents. We keep these for as long as IRDAI
          regulations and other laws require.
        </p>
        <p>
          See our <Link href="/privacy">Privacy Policy</Link> for more on how we handle your data.
        </p>
      </>
    ),
  },
];

export default function DeleteAccountPage() {
  return (
    <LegalPage
      eyebrow="Account"
      title="Delete your Qura Insure account"
      intro={<p>This page is for users of the Qura Insure mobile app.</p>}
      sections={SECTIONS}
    />
  );
}
