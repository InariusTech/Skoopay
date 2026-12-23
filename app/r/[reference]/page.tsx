"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { dateTime, naira } from "@/lib/format";
import { PublicShell } from "@/components/Shell";
import { Btn, Card, Logo, Spinner } from "@/components/ui";

type Status = {
  reference: string;
  status: "pending" | "confirmed" | "rejected";
  reject_reason: string | null;
  payer_name: string;
  payer_matric: string;
  amount_ngn: number;
  created_at: string;
  decided_at: string | null;
  levy_title: string;
  levy_code: string;
  org_name: string;
  institution: string;
};

export default function ReceiptPage() {
  const { reference } = useParams<{ reference: string }>();
  const [p, setP] = useState<Status | null | undefined>(undefined);
  const [checking, setChecking] = useState(false);

  const load = useCallback(async () => {
    setChecking(true);
    const { data } = await supabase().rpc("get_payment_status", { p_reference: reference });
    setP((data as Status) ?? null);
    setChecking(false);
  }, [reference]);

  useEffect(() => {
    load();
  }, [load]);

  if (p === undefined) {
    return (
      <PublicShell>
        <Spinner />
      </PublicShell>
    );
  }
  if (p === null) {
    return (
      <PublicShell>
        <Card className="text-center">
          <h1 className="text-lg font-bold text-navy">Receipt not found</h1>
          <p className="mt-1 text-sm text-slate-600">Check the receipt number and try again.</p>
        </Card>
      </PublicShell>
    );
  }

  return (
    <PublicShell>
      {p.status === "confirmed" ? (
        <Card className="!p-6">
          <div className="flex items-center justify-between">
            <Logo />
            <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-bold text-brand-dark">PAID</span>
          </div>
          <h1 className="mt-5 text-xl font-extrabold text-navy">Payment receipt</h1>
          <div className="mt-1 text-3xl font-extrabold text-brand-dark">{naira(p.amount_ngn)}</div>
          <dl className="mt-5 space-y-3 text-sm">
            {[
              ["For", p.levy_title],
              ["Paid to", `${p.org_name}, ${p.institution}`],
              ["Paid by", p.payer_name],
              ["Matric number", p.payer_matric],
              ["Receipt number", p.reference],
              ["Submitted", dateTime(p.created_at)],
              ["Confirmed", dateTime(p.decided_at)],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                <dt className="text-slate-500">{k}</dt>
                <dd className="text-right font-semibold text-slate-900">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-xs text-slate-500">
            Paid by bank transfer and confirmed by the treasurer of {p.org_name}. Issued through Skoopay.
          </p>
          <p className="mt-3 text-xs text-slate-500">
            Anyone can check this receipt at {typeof window !== "undefined" ? window.location.origin : ""}/verify/{p.reference}
          </p>
          <Btn className="mt-5 w-full print:hidden" variant="dark" onClick={() => window.print()}>
            Print or save as PDF
          </Btn>
          <Link
            href={`/verify/${p.reference}`}
            className="mt-3 block text-center text-sm font-semibold text-brand-dark underline print:hidden"
          >
            Open public verification page
          </Link>
        </Card>
      ) : null}

      {p.status === "pending" ? (
        <Card className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-xl">⏳</div>
          <h1 className="mt-3 text-xl font-extrabold text-navy">Payment received</h1>
          <p className="mt-1 text-sm text-slate-600">
            {p.org_name} will check the transfer and confirm it. Your receipt appears on this page once confirmed.
          </p>
          <div className="mt-4 rounded-lg bg-slate-50 px-3 py-3 text-sm">
            <div className="text-slate-500">Your receipt number</div>
            <div className="text-lg font-extrabold tracking-wider text-navy">{p.reference}</div>
          </div>
          <p className="mt-3 text-xs text-slate-500">Save this page or the number. You can come back to check the status.</p>
          <Btn className="mt-4" variant="ghost" onClick={load} disabled={checking}>
            {checking ? "Checking..." : "Check status"}
          </Btn>
        </Card>
      ) : null}

      {p.status === "rejected" ? (
        <Card className="text-center">
          <h1 className="text-xl font-extrabold text-red-700">Payment not confirmed</h1>
          <p className="mt-2 text-sm text-slate-700">
            {p.reject_reason ? `Reason: ${p.reject_reason}` : "The treasurer could not confirm this payment."}
          </p>
          <p className="mt-2 text-sm text-slate-600">Check your transfer and submit again with the correct proof.</p>
          <Link
            href={`/pay/${p.levy_code}`}
            className="mt-4 inline-flex items-center justify-center rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
          >
            Submit again
          </Link>
        </Card>
      ) : null}
    </PublicShell>
  );
}
