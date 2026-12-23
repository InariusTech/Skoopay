"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRequireUser } from "@/lib/useUser";
import { BANKS, ORG_TYPES } from "@/lib/types";
import { Shell } from "@/components/Shell";
import { Btn, Card, ErrorBox, Field, Spinner, inputCls } from "@/components/ui";

export default function NewOrgPage() {
  const router = useRouter();
  const { ready } = useRequireUser();
  const [f, setF] = useState({
    name: "",
    type: "sug",
    institution: "",
    bank: "",
    accountName: "",
    accountNumber: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setF((p) => ({ ...p, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!/^[0-9]{10}$/.test(f.accountNumber.trim())) {
      setError("Account number must be exactly 10 digits.");
      return;
    }
    setBusy(true);
    const { data, error: err } = await supabase().rpc("create_organisation", {
      p_name: f.name,
      p_type: f.type,
      p_institution: f.institution,
      p_bank_name: f.bank,
      p_account_name: f.accountName,
      p_account_number: f.accountNumber,
    });
    setBusy(false);
    if (err) return setError(err.message);
    router.replace(`/dashboard/${data as string}`);
  }

  return (
    <Shell back={{ href: "/dashboard", label: "Your student bodies" }}>
      <h1 className="text-2xl font-extrabold text-navy">Set up your student body</h1>
      <p className="mt-1 text-sm text-slate-600">
        Students will see these bank details on your payment links. Use an account your executives control.
      </p>
      {!ready ? (
        <Spinner />
      ) : (
        <Card className="mt-4">
          <form onSubmit={submit} className="space-y-4">
            <Field label="Name of student body" hint="Example: Faculty of Arts Students Association">
              <input required className={inputCls} value={f.name} onChange={set("name")} />
            </Field>
            <Field label="Type">
              <select className={inputCls} value={f.type} onChange={set("type")}>
                {ORG_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="School or university">
              <input
                required
                className={inputCls}
                value={f.institution}
                onChange={set("institution")}
                placeholder="University of Ibadan"
              />
            </Field>
            <div className="border-t border-slate-200 pt-4 text-sm font-bold text-navy">
              Bank account that receives payments
            </div>
            <Field label="Bank">
              <input required list="banks" className={inputCls} value={f.bank} onChange={set("bank")} />
              <datalist id="banks">
                {BANKS.map((b) => (
                  <option key={b} value={b} />
                ))}
              </datalist>
            </Field>
            <Field label="Account name">
              <input required className={inputCls} value={f.accountName} onChange={set("accountName")} />
            </Field>
            <Field label="Account number">
              <input
                required
                inputMode="numeric"
                maxLength={10}
                className={inputCls}
                value={f.accountNumber}
                onChange={set("accountNumber")}
              />
            </Field>
            <ErrorBox message={error} />
            <Btn type="submit" disabled={busy} className="w-full">
              {busy ? "Saving..." : "Create student body"}
            </Btn>
          </form>
        </Card>
      )}
    </Shell>
  );
}
