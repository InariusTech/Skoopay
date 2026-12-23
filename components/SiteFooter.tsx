import Link from "next/link";
import { SITE } from "@/lib/site";

export function SiteFooter() {
  const links = [
    ["/about", "About"],
    ["/how-verification-works", "How verification works"],
    ["/verify", "Check a receipt"],
    ["/privacy", "Privacy"],
    ["/terms", "Terms"],
    ["/contact", "Contact"],
  ];
  return (
    <footer className="mt-10 border-t border-slate-200 bg-white px-4 py-6 text-center text-xs text-slate-500 print:hidden">
      <div className="mx-auto max-w-3xl">
        <p className="font-semibold text-slate-700">{SITE.securityLine}</p>
        <nav className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1">
          {links.map(([href, label]) => (
            <Link key={href} href={href} className="hover:text-slate-800 hover:underline">
              {label}
            </Link>
          ))}
        </nav>
        <p className="mt-3">
          Skoopay is a free pilot by {SITE.operator}. Support:{" "}
          <a className="underline" href={`mailto:${SITE.email}`}>
            {SITE.email}
          </a>{" "}
          or{" "}
          <a className="underline" href={SITE.whatsapp} target="_blank" rel="noopener noreferrer">
            WhatsApp {SITE.phoneDisplay}
          </a>
        </p>
      </div>
    </footer>
  );
}
