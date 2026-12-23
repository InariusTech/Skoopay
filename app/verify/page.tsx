"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { PublicShell } from "@/components/Shell";
import { Btn, Card, Field, inputCls } from "@/components/ui";

export default function VerifyIndex() {
  const router = useRouter();
  const [ref, setRef] = useState("");
  return (
    <PublicShell>
      <h1 className="text-2xl font-extrabold text-navy">Check a receipt</h1>
      <p className="mt-1 text-sm text-slate-600">Enter the receipt number to see if it is real. It starts with SKP.</p>
      <Card className="mt-4">
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            const v = ref.trim().toUpperCase();
            if (v) router.push(`/verify/${encodeURIComponent(v)}`);
          }}
        >
          <Field label="Receipt number">
            <input className={inputCls} value={ref} onChange={(e) => setRef(e.target.value)} placeholder="SKP-XXXXXXXXXX" required />
          </Field>
          <Btn type="submit" className="w-full">
            Check receipt
          </Btn>
        </form>
      </Card>
    </PublicShell>
  );
}
