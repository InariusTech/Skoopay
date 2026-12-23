import type { Metadata } from "next";
import { LegalPage } from "@/components/Legal";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Skoopay",
  description: "Skoopay helps Nigerian student bodies collect dues and levies with one link and a receipt for every payment.",
};

export default function About() {
  return (
    <LegalPage title="About Skoopay">
      <p>
        Skoopay helps student bodies in Nigeria collect dues and levies. A student union, faculty, department, hall or
        club shares one payment link. Students pay by normal bank transfer and upload proof. The treasurer confirms the
        payment and the student gets a receipt.
      </p>
      <h2>Why we built it</h2>
      <p>
        Student treasurers often collect dues through WhatsApp screenshots and paper lists. It is slow, easy to get wrong,
        and hard to prove who paid. Skoopay keeps one clear record for every payment.
      </p>
      <h2>What Skoopay is and is not</h2>
      <ul>
        <li>Skoopay is a record keeping and receipt tool.</li>
        <li>Skoopay is not a bank and does not hold your money. Students pay directly into the student body&apos;s own bank account.</li>
        <li>{SITE.securityLine}</li>
      </ul>
      <h2>Who runs it</h2>
      <p>
        Skoopay is built and run by {SITE.operator}, based in Ibadan, Nigeria. It is a free pilot for student bodies
        while we learn what works.
      </p>
      <h2>Talk to us</h2>
      <p>
        Email <a href={`mailto:${SITE.email}`}>{SITE.email}</a> or message us on{" "}
        <a href={SITE.whatsapp}>WhatsApp {SITE.phoneDisplay}</a>.
      </p>
    </LegalPage>
  );
}
