"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { dateTime, naira } from "@/lib/format";
import { PublicShell } from "@/components/Shell";
import { Card, Spinner } from "@/components/ui";

type Receipt = {
  reference: string;
  amount_ngn: number;
  confirmed_at: string | null;
  levy_title: string;
  org_name: string;
  institution: string;
  payer_masked: string;
};

export default function VerifyPage() {
  const { reference } = useParams<{ reference: string }>();
  const [r, setR] = useState<Receipt | null | undefined>(undefined);

  useEffect(() => {
    supabase()
      .rpc("verify_receipt", { p_reference: decodeURIComponent(reference) })
      .then(({ data }) => setR((data as Receipt) ?? null));
  }, [reference]);

  if (r === undefined) {
    return (
      <PublicShell>
        <Spinner />
      </PublicShell>
    );
  }

  return (
    <PublicShell>
      {r ? (
        <Card className="!p-6">
          <div className="inline-block rounded-full bg-brand-soft px-3 py-1 text-xs font-bold text-brand-dark">VERIFIED</div>
          <h1 className="mt-3 text-xl font-extrabold text-navy">This receipt is real</h1>
          <dl className="mt-4 space-y-3 text-sm">
            {[
              ["Receipt number", r.reference],
              ["Student body", `${r.org_name}, ${r.institution}`],
              ["For", r.levy_title],
              ["Amount", naira(r.amount_ngn)],
              ["Paid by", r.payer_masked],
              ["Confirmed", dateTime(r.confirmed_at)],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                <dt className="text-slate-500">{k}</dt>
                <dd className="text-right font-semibold text-slate-900">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-xs text-slate-500">
            Confirmed by the treasurer of {r.org_name}. Compare these details with the receipt you were shown.
          </p>
        </Card>
      ) : (
        <Card className="text-center">
          <h1 className="text-xl font-extrabold text-red-700">No confirmed receipt found</h1>
          <p className="mt-2 text-sm text-slate-700">
            This number does not match a confirmed payment. The payment may still be pending, or the receipt may be fake.
            Ask the treasurer, or contact us.
          </p>
          <Link href="/verify" className="mt-4 inline-block text-sm font-semibold text-brand-dark underline">
            Check another number
          </Link>
        </Card>
      )}
    </PublicShell>
  );
}
