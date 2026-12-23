import type { Metadata } from "next";
import { LegalPage } from "@/components/Legal";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of use",
  description: "The rules for using Skoopay during the free pilot.",
};

export default function Terms() {
  return (
    <LegalPage title="Terms of use" updated={SITE.updated}>
      <p>
        These terms are an agreement between you and {SITE.operator} (&quot;we&quot;) for using Skoopay. By using the site you
        accept them. If you do not agree, please do not use Skoopay.
      </p>

      <h2>1. What Skoopay is</h2>
      <p>
        Skoopay is a tool that helps student bodies record and confirm dues paid by bank transfer, and issue receipts.
        Skoopay is not a bank, a payment processor or a wallet. We do not hold, send or receive your money. Payments go
        straight from the student to the student body&apos;s bank account.
      </p>

      <h2>2. Free pilot</h2>
      <p>
        Skoopay is a free pilot. We may change, pause or stop features at any time. We will try to give treasurers notice
        before we stop the service, and to let them download their records first. We may later introduce paid features or
        fees. We will tell you clearly before any fee applies to you.
      </p>

      <h2>3. Treasurer accounts</h2>
      <ul>
        <li>You must give true information and use a bank account that your student body controls.</li>
        <li>You must be authorised by your student body to collect its dues.</li>
        <li>Keep your password private. You are responsible for what happens on your account.</li>
        <li>You must check your bank account before you confirm a payment. A receipt from Skoopay only means that a treasurer confirmed it.</li>
        <li>Only upload student details you are allowed to hold, and use them only to manage your levies.</li>
      </ul>

      <h2>4. Students who pay</h2>
      <ul>
        <li>Pay only to the account shown on the payment link, and only after checking that the link came from your treasurer.</li>
        <li>Upload your own, real proof of payment. Do not edit or fake a screenshot.</li>
        <li>Keep your receipt number safe.</li>
      </ul>

      <h2>5. Not allowed</h2>
      <ul>
        <li>Fake payments, fake or edited proof, or using one proof for several payments.</li>
        <li>Collecting money for something that is not a real student body activity, or for an illegal purpose.</li>
        <li>Trying to break, overload or get around the security of Skoopay.</li>
        <li>Collecting personal data from the site, or pretending to be another person or organisation.</li>
      </ul>
      <p>We may remove content, reject submissions or suspend accounts that break these rules.</p>

      <h2>6. Disputes about payments</h2>
      <p>
        If a payment is wrongly rejected or confirmed, the student and the student body must settle it between
        themselves. We can help by showing the record of what happened, but we do not decide disputes and we cannot
        refund money because we do not hold it.
      </p>

      <h2>7. Your data</h2>
      <p>
        Our <a href="/privacy">Privacy notice</a> explains how we handle personal data. Treasurers stay responsible for
        the student data they collect through their levies.
      </p>

      <h2>8. No guarantees</h2>
      <p>
        We work hard to keep Skoopay accurate and available, but it is provided as it is, without promises that it will
        always work or be error free. Keep your own copy of important records by using the CSV download.
      </p>

      <h2>9. Our responsibility</h2>
      <p>
        To the extent the law allows, we are not responsible for losses caused by a wrong confirmation, a fake transfer,
        a treasurer&apos;s mistake or misconduct, bank delays, or the service being unavailable. Nothing in these terms limits
        any right you have under Nigerian law that cannot be limited.
      </p>

      <h2>10. Changes and law</h2>
      <p>
        We may update these terms and will change the date above when we do. Using Skoopay after a change means you accept
        it. These terms follow the laws of the Federal Republic of Nigeria.
      </p>

      <h2>11. Contact</h2>
      <p>
        <a href={`mailto:${SITE.email}`}>{SITE.email}</a> or <a href={SITE.whatsapp}>WhatsApp {SITE.phoneDisplay}</a>.
      </p>
    </LegalPage>
  );
}
