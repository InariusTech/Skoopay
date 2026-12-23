import Link from "next/link";
import { Logo, LinkBtn } from "@/components/ui";
import { SiteFooter } from "@/components/SiteFooter";

const steps = [
  { n: "1", t: "Create a levy", d: "Add the amount, deadline and your bank account. Skoopay gives you a payment link." },
  { n: "2", t: "Share the link", d: "Post it in WhatsApp and class groups. Students pay by transfer and upload proof." },
  { n: "3", t: "Confirm in one tap", d: "Check your bank alert, tap confirm, and the student gets a receipt instantly." },
];

export default function Home() {
  return (
    <div className="flex-1">
      <section className="bg-navy text-white">
        <div className="mx-auto max-w-3xl px-4 pb-14 pt-6">
          <nav className="flex items-center justify-between">
            <Logo light />
            <Link href="/login" className="text-sm font-semibold text-slate-300 hover:text-white">
              Log in
            </Link>
          </nav>
          <h1 className="mt-14 text-3xl font-extrabold leading-tight sm:text-5xl">
            Collect dues. <span className="text-brand">Prove every payment.</span>
          </h1>
          <p className="mt-4 max-w-xl text-base text-slate-300 sm:text-lg">
            Skoopay helps student unions, faculties and departments collect levies with one link,
            see who has paid and who has not, and give every student a receipt.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <LinkBtn href="/signup" className="px-6 py-3 text-base">
              Set up your student body
            </LinkBtn>
            <LinkBtn href="/login" variant="ghost" className="px-6 py-3 text-base">
              Log in
            </LinkBtn>
          </div>
          <p className="mt-4 text-xs text-slate-400">Free pilot for student bodies. No app to install. Skoopay never asks for your bank password, PIN or OTP.</p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-12">
        <h2 className="text-xl font-extrabold text-navy">How it works</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {steps.map((s) => (
            <div key={s.n} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-navy text-sm font-bold text-white">
                {s.n}
              </div>
              <h3 className="mt-3 font-bold text-navy">{s.t}</h3>
              <p className="mt-1 text-sm text-slate-600">{s.d}</p>
            </div>
          ))}
        </div>
        <div className="mt-8 rounded-2xl bg-brand-soft p-5 text-sm text-brand-dark">
          <strong>Paying a levy?</strong> Open the payment link your treasurer shared with you. You do not need an account.
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
