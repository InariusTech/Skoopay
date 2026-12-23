import type { Metadata } from "next";
import { LegalPage } from "@/components/Legal";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact Skoopay",
  description: "Contact Skoopay support by email or WhatsApp.",
};

export default function Contact() {
  return (
    <LegalPage title="Contact us">
      <p>We reply as fast as we can, usually within one working day.</p>
      <ul>
        <li>
          Email: <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
        </li>
        <li>
          WhatsApp: <a href={SITE.whatsapp}>{SITE.phoneDisplay}</a>
        </li>
        <li>Operator: {SITE.operator}, Ibadan, Nigeria</li>
      </ul>
      <h2>Which person should you contact?</h2>
      <ul>
        <li>
          <strong>Your payment is not confirmed:</strong> contact the treasurer of your student body first. They confirm
          payments, not us.
        </li>
        <li>
          <strong>You think a receipt is fake, or someone is misusing Skoopay:</strong> contact us.
        </li>
        <li>
          <strong>Privacy requests</strong> (see your data, correct it or delete it): contact us. See the{" "}
          <a href="/privacy">Privacy notice</a>.
        </li>
      </ul>
      <p className="rounded-lg bg-brand-soft p-3 text-brand-dark">{SITE.securityLine} If someone claiming to be from Skoopay asks for these, it is a scam.</p>
    </LegalPage>
  );
}
