import type { Metadata } from "next";
import { LegalPage } from "@/components/Legal";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "How verification works",
  description: "How Skoopay checks payments and how you can confirm that a receipt is real.",
};

export default function HowItWorks() {
  return (
    <LegalPage title="How verification works">
      <p>
        Skoopay does not move your money. Students pay by bank transfer straight into the student body&apos;s account. Here
        is how each payment is checked.
      </p>
      <h2>For students</h2>
      <ol className="list-decimal space-y-2 pl-5">
        <li>You open the payment link from your treasurer and see the amount and the bank details.</li>
        <li>You send the money from your own bank app. Skoopay never sees your bank login.</li>
        <li>You enter your name, matric number, the date you paid and your bank, then upload your transfer screenshot.</li>
        <li>You get a receipt number that starts with SKP. The status is Pending.</li>
        <li>The treasurer checks their bank alert. They tap Confirm or Reject. You see the result on the same page.</li>
      </ol>
      <h2>Checks built in</h2>
      <ul>
        <li>Every payment has its own receipt number.</li>
        <li>One matric number can only have one active payment per levy.</li>
        <li>The same screenshot cannot be used for two payments.</li>
        <li>Each confirm or reject is recorded with who did it and when.</li>
        <li>Proof files are private. Only the treasurers of that student body can open them.</li>
        <li>Too many attempts from one device are blocked.</li>
      </ul>
      <h2>Check that a receipt is real</h2>
      <p>
        Anyone can check a receipt at <a href="/verify">skoopay.vercel.app/verify</a> by entering the receipt number. A real
        receipt shows the student body, the levy, the amount and the date it was confirmed. A fake screenshot will not
        match.
      </p>
      <h2>What we do not do</h2>
      <p>{SITE.securityLine} We do not hold money. Skoopay confirms nothing by itself. A treasurer confirms each payment after checking the bank account.</p>
    </LegalPage>
  );
}
