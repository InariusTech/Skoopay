import type { Metadata } from "next";
import { LegalPage } from "@/components/Legal";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy notice",
  description: "What personal data Skoopay collects, why, who can see it and how long we keep it.",
};

export default function Privacy() {
  return (
    <LegalPage title="Privacy notice" updated={SITE.updated}>
      <p>
        This notice explains how {SITE.operator} (&quot;we&quot;) handles personal data on Skoopay, under the Nigeria Data
        Protection Act 2023. We keep it short and plain.
      </p>

      <h2>Who is responsible for your data</h2>
      <ul>
        <li>
          <strong>Treasurer accounts:</strong> we are the data controller. We decide why and how your account data is used.
        </li>
        <li>
          <strong>Student payment records:</strong> the student body (union, faculty, department or club) that created the
          levy decides why the data is collected. We process it for them. Questions about a particular levy can also go to
          that student body&apos;s treasurer.
        </li>
      </ul>

      <h2>What we collect</h2>
      <ul>
        <li>
          <strong>From students who pay:</strong> full name, matric number, phone number (optional), date of transfer, sender
          bank, and the proof of payment file you upload (usually a screenshot).
        </li>
        <li>
          <strong>From treasurers:</strong> email address, password (stored in a protected form, we cannot read it), the
          student body details, the bank account name and number where payments are received, student lists the treasurer
          uploads, and a record of which payments they confirmed or rejected.
        </li>
        <li>
          <strong>Technical data:</strong> basic device and network information, used to stop abuse and keep the service
          running.
        </li>
      </ul>
      <p>
        {SITE.securityLine} We never ask for card numbers. Please do not put them in any form on Skoopay. Proof
        screenshots may show your account number, so crop out anything you do not need to share.
      </p>

      <h2>Why we use it</h2>
      <ul>
        <li>To record each payment and confirm it with the student body.</li>
        <li>To show the treasurer who has paid and who has not.</li>
        <li>To give you a receipt and let others check that the receipt is real.</li>
        <li>To prevent fraud and abuse, and to keep the service secure.</li>
      </ul>
      <p>
        Our legal basis is that this is needed to provide the service you asked for, and our legitimate interest in
        preventing fraud. We do not sell your data and we do not use it for advertising.
      </p>

      <h2>Who can see it</h2>
      <ul>
        <li>The treasurers and executives of the student body that collects the levy can see payment records and proof files.</li>
        <li>Anyone with a receipt number can see a limited public receipt check: student body, levy, amount, date and your first name with the first letter of your surname. They cannot see your matric number or phone number.</li>
        <li>We can access data when needed to run, protect and support the service.</li>
        <li>Our service providers host the data for us. We use Supabase for the database and file storage, and Vercel to host the website. Data may be stored outside Nigeria. We choose providers that apply security controls, and we only share what they need.</li>
        <li>We may disclose data if a law or a court requires it.</li>
      </ul>

      <h2>How long we keep it</h2>
      <ul>
        <li>Payment records and proof files: up to 12 months after the levy closes, then deleted or anonymised. A student body may ask us to delete a levy&apos;s data earlier.</li>
        <li>Treasurer accounts: until you ask us to close the account.</li>
        <li>Anti abuse logs: up to 30 days.</li>
      </ul>

      <h2>How we protect it</h2>
      <ul>
        <li>Proof files are stored privately. They are not public links.</li>
        <li>Access is limited by account, and treasurers only see their own student body.</li>
        <li>Connections to the site are encrypted.</li>
        <li>If a data breach puts your rights at risk, we will tell the Nigeria Data Protection Commission within 72 hours of becoming aware, and tell you without delay when the risk is high.</li>
      </ul>

      <h2>Your rights</h2>
      <p>
        You can ask us to show you your data, correct it, delete it, limit how we use it, or give you a copy. You can also
        object to certain uses. Email <a href={`mailto:${SITE.email}`}>{SITE.email}</a> or message us on{" "}
        <a href={SITE.whatsapp}>WhatsApp</a>. We will reply within 30 days. If you are not happy with our answer, you can
        complain to the Nigeria Data Protection Commission (ndpc.gov.ng).
      </p>

      <h2>Children</h2>
      <p>Skoopay is made for students. If you are under 18, please ask a parent or guardian before you use it.</p>

      <h2>Cookies</h2>
      <p>We use only the cookies and browser storage needed to keep treasurers signed in. We do not use advertising or tracking cookies.</p>

      <h2>Changes</h2>
      <p>If we change this notice we will update the date above. For big changes we will tell treasurers by email.</p>

      <h2>Contact</h2>
      <p>
        {SITE.operator}, Ibadan, Nigeria. <a href={`mailto:${SITE.email}`}>{SITE.email}</a>, {SITE.phoneDisplay}.
      </p>
    </LegalPage>
  );
}
