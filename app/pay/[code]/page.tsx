"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { copyText, dateShort, naira } from "@/lib/format";
import { BANKS } from "@/lib/types";
import { PublicShell } from "@/components/Shell";
import { Btn, Card, ErrorBox, Field, Spinner, inputCls } from "@/components/ui";

type PublicLevy = {
  title: string;
  description: string | null;
  amount_ngn: number;
  deadline: string | null;
  is_open: boolean;
  org_name: string;
  institution: string;
  bank_name: string;
  account_name: string;
  account_number: string;
};

const ALLOWED = ["image/jpeg", "image/png", "image/webp", "application/pdf"];

export default function PayPage() {
  const { code } = useParams<{ code: string }>();
  const router = useRouter();
  const [levy, setLevy] = useState<PublicLevy | null | undefined>(undefined);
  const [name, setName] = useState("");
  const [matric, setMatric] = useState("");
  const [phone, setPhone] = useState("");
  const [transferDate, setTransferDate] = useState("");
  const [senderBank, setSenderBank] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    supabase()
      .rpc("get_public_levy", { p_code: code })
      .then(({ data }) => setLevy((data as PublicLevy) ?? null));
  }, [code]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!file) return setError("Upload your payment proof (a screenshot or PDF of the transfer).");
    if (!ALLOWED.includes(file.type)) return setError("Use a JPG, PNG or PDF file for your proof.");
    if (file.size > 5 * 1024 * 1024) return setError("The file is too large. Keep it under 5 MB.");

    setBusy(true);
    const sb = supabase();
    let proofHash: string | null = null;
    try {
      const buf = await file.arrayBuffer();
      const digest = await crypto.subtle.digest("SHA-256", buf);
      proofHash = Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    } catch {
      proofHash = null;
    }
    const ext = file.type === "application/pdf" ? "pdf" : file.type.split("/")[1];
    const path = `incoming/${crypto.randomUUID()}.${ext}`;
    const up = await sb.storage.from("proofs").upload(path, file, { contentType: file.type });
    if (up.error) {
      setBusy(false);
      return setError("Could not upload your proof. Check your network and try again.");
    }
    const { data, error: err } = await sb.rpc("submit_payment", {
      p_code: code,
      p_name: name,
      p_matric: matric,
      p_phone: phone || null,
      p_proof_path: path,
      p_transfer_date: transferDate,
      p_sender_bank: senderBank || null,
      p_proof_hash: proofHash,
    });
    setBusy(false);
    if (err) return setError(err.message);
    router.push(`/r/${(data as { reference: string }).reference}`);
  }

  if (levy === undefined) {
    return (
      <PublicShell>
        <Spinner />
      </PublicShell>
    );
  }
  if (levy === null) {
    return (
      <PublicShell>
        <Card className="text-center">
          <h1 className="text-lg font-bold text-navy">Payment link not found</h1>
          <p className="mt-1 text-sm text-slate-600">Check the link with your treasurer and try again.</p>
        </Card>
      </PublicShell>
    );
  }

  return (
    <PublicShell>
      <div className="text-sm font-semibold text-brand-dark">{levy.org_name}</div>
      <div className="text-xs text-slate-500">{levy.institution}</div>
      <h1 className="mt-2 text-2xl font-extrabold text-navy">{levy.title}</h1>
      <div className="mt-1 text-3xl font-extrabold text-brand-dark">{naira(levy.amount_ngn)}</div>
      {levy.deadline ? <div className="text-sm text-slate-600">Pay before {dateShort(levy.deadline)}</div> : null}
      {levy.description ? <p className="mt-3 text-sm text-slate-700">{levy.description}</p> : null}

      {!levy.is_open ? (
        <Card className="mt-5 border-amber-200 bg-amber-50 text-sm text-amber-800">
          This payment is closed. Contact your treasurer if you think this is a mistake.
        </Card>
      ) : (
        <>
          <Card className="mt-5">
            <div className="text-sm font-bold text-navy">Step 1. Transfer {naira(levy.amount_ngn)} to</div>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Bank</dt>
                <dd className="font-semibold text-slate-900">{levy.bank_name}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Account name</dt>
                <dd className="text-right font-semibold text-slate-900">{levy.account_name}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500">Account number</dt>
                <dd className="flex items-center gap-2 font-extrabold tracking-wider text-slate-900">
                  {levy.account_number}
                  <button
                    type="button"
                    className="rounded-md border border-slate-300 px-2 py-1 text-xs font-semibold text-slate-700"
                    onClick={async () => {
                      if (await copyText(levy.account_number)) {
                        setCopied(true);
                        setTimeout(() => setCopied(false), 1500);
                      }
                    }}
                  >
                    {copied ? "Copied" : "Copy"}
                  </button>
                </dd>
              </div>
            </dl>
          </Card>

          <Card className="mt-4">
            <div className="text-sm font-bold text-navy">Step 2. Tell us who paid and upload proof</div>
            <form onSubmit={submit} className="mt-3 space-y-4">
              <Field label="Full name">
                <input required className={inputCls} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
              </Field>
              <Field label="Matric number">
                <input required className={inputCls} value={matric} onChange={(e) => setMatric(e.target.value)} />
              </Field>
              <Field label="Phone number (optional)">
                <input
                  type="tel"
                  inputMode="tel"
                  className={inputCls}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  autoComplete="tel"
                />
              </Field>
              <Field label="Date you made the transfer">
                <input
                  required
                  type="date"
                  className={inputCls}
                  value={transferDate}
                  max={new Date().toISOString().slice(0, 10)}
                  onChange={(e) => setTransferDate(e.target.value)}
                />
              </Field>
              <Field label="Bank you paid from (optional)">
                <input list="sender-banks" className={inputCls} value={senderBank} onChange={(e) => setSenderBank(e.target.value)} />
                <datalist id="sender-banks">
                  {BANKS.map((b) => (
                    <option key={b} value={b} />
                  ))}
                </datalist>
              </Field>
              <Field label="Payment proof" hint="Screenshot or PDF of your transfer receipt. Max 5 MB.">
                <input
                  required
                  type="file"
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  className="block w-full text-sm text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-navy file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-white"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                />
              </Field>
              <ErrorBox message={error} />
              <Btn type="submit" disabled={busy} className="w-full py-3 text-base">
                {busy ? "Submitting..." : "Submit payment"}
              </Btn>
              <p className="text-center text-xs text-slate-500">
                Your treasurer checks the transfer and confirms it. You then get a receipt on the next page.
              </p>
              <p className="rounded-lg bg-brand-soft px-3 py-2 text-center text-xs font-semibold text-brand-dark">
                Skoopay never asks for your bank password, PIN or OTP. Never type them here.
              </p>
            </form>
          </Card>
        </>
      )}
    </PublicShell>
  );
}
