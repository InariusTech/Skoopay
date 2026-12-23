"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRequireUser } from "@/lib/useUser";
import { Shell } from "@/components/Shell";
import { Btn, Card, ErrorBox, Field, Spinner, inputCls } from "@/components/ui";

export default function NewLevyPage() {
  const { orgId } = useParams<{ orgId: string }>();
  const router = useRouter();
  const { ready } = useRequireUser();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [deadline, setDeadline] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const amt = Number(amount.replace(/,/g, ""));
    if (!Number.isInteger(amt) || amt <= 0) {
      setError("Enter the amount in naira as a whole number, for example 3000.");
      return;
    }
    setBusy(true);
    const { data, error: err } = await supabase()
      .from("levies")
      .insert({
        org_id: orgId,
        title: title.trim(),
        description: description.trim() || null,
        amount_ngn: amt,
        deadline: deadline || null,
      })
      .select("id")
      .single();
    setBusy(false);
    if (err) return setError(err.message);
    router.replace(`/dashboard/${orgId}/levies/${data.id}`);
  }

  return (
    <Shell back={{ href: `/dashboard/${orgId}`, label: "Back" }}>
      <h1 className="text-2xl font-extrabold text-navy">New levy</h1>
      <p className="mt-1 text-sm text-slate-600">You get a payment link as soon as you save.</p>
      {!ready ? (
        <Spinner />
      ) : (
        <Card className="mt-4">
          <form onSubmit={submit} className="space-y-4">
            <Field label="What is it for?" hint="Example: SUG dues 2026/2027">
              <input required className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} />
            </Field>
            <Field label="Amount (naira)">
              <input
                required
                inputMode="numeric"
                className={inputCls}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="3000"
              />
            </Field>
            <Field label="Deadline (optional)">
              <input type="date" className={inputCls} value={deadline} onChange={(e) => setDeadline(e.target.value)} />
            </Field>
            <Field label="Note to students (optional)">
              <textarea
                rows={3}
                maxLength={1000}
                className={inputCls}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </Field>
            <ErrorBox message={error} />
            <Btn type="submit" disabled={busy} className="w-full">
              {busy ? "Saving..." : "Create levy and get link"}
            </Btn>
          </form>
        </Card>
      )}
    </Shell>
  );
}
