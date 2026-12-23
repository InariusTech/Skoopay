"use client";

import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRequireUser } from "@/lib/useUser";
import { normMatric } from "@/lib/format";
import { Shell } from "@/components/Shell";
import { Btn, Card, ErrorBox, Spinner, inputCls } from "@/components/ui";

type Row = { id: string; full_name: string; matric: string; phone: string | null };

export default function RosterPage() {
  const { orgId } = useParams<{ orgId: string }>();
  const { ready } = useRequireUser();
  const [rows, setRows] = useState<Row[]>([]);
  const [count, setCount] = useState(0);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    const { data, count: c, error: err } = await supabase()
      .from("roster")
      .select("id, full_name, matric, phone", { count: "exact" })
      .eq("org_id", orgId)
      .order("full_name")
      .limit(300);
    if (err) setError(err.message);
    setRows((data ?? []) as Row[]);
    setCount(c ?? 0);
    setLoading(false);
  }, [orgId]);

  useEffect(() => {
    if (ready) load();
  }, [ready, load]);

  async function importList() {
    setError("");
    setNotice("");
    const parsed: { org_id: string; full_name: string; matric: string; phone: string | null }[] = [];
    let skipped = 0;
    for (const line of text.split(/\r?\n/)) {
      if (!line.trim()) continue;
      const parts = line.split(/[,\t]/).map((p) => p.trim());
      const [name, matric, phone] = parts;
      if (!name || !matric || name.length < 2 || normMatric(matric).length < 3) {
        skipped++;
        continue;
      }
      parsed.push({ org_id: orgId, full_name: name, matric: normMatric(matric), phone: phone || null });
    }
    if (parsed.length === 0) {
      setError("No valid lines found. Use: Full name, Matric number, Phone (optional).");
      return;
    }
    // remove duplicate matric numbers inside the pasted list
    const unique = Array.from(new Map(parsed.map((r) => [r.matric, r])).values());
    setBusy(true);
    const { error: err } = await supabase().from("roster").upsert(unique, { onConflict: "org_id,matric" });
    setBusy(false);
    if (err) return setError(err.message);
    setNotice(`Saved ${unique.length} students.${skipped ? ` Skipped ${skipped} lines that were incomplete.` : ""}`);
    setText("");
    load();
  }

  async function remove(id: string) {
    const { error: err } = await supabase().from("roster").delete().eq("id", id);
    if (err) return setError(err.message);
    load();
  }

  return (
    <Shell back={{ href: `/dashboard/${orgId}`, label: "Back" }}>
      <h1 className="text-2xl font-extrabold text-navy">Student list</h1>
      <p className="mt-1 text-sm text-slate-600">
        Add your members once. Skoopay then shows you exactly who has not paid each levy.
      </p>
      <Card className="mt-4 space-y-3">
        <div className="text-sm font-bold text-navy">Paste students, one per line</div>
        <textarea
          rows={6}
          className={`${inputCls} font-mono text-sm`}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={"Ade Bello, 123456, 08012345678\nChioma Okeke, 234567"}
        />
        <p className="text-xs text-slate-500">Format: Full name, Matric number, Phone (optional). You can paste straight from Excel.</p>
        <ErrorBox message={error} />
        {notice ? <p className="text-sm font-semibold text-brand-dark">{notice}</p> : null}
        <Btn onClick={importList} disabled={busy || !text.trim()}>
          {busy ? "Saving..." : "Save to list"}
        </Btn>
      </Card>

      <h2 className="mt-6 text-lg font-extrabold text-navy">{count} on your list</h2>
      {loading ? <Spinner /> : null}
      <div className="mt-2 divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {rows.map((r) => (
          <div key={r.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
            <div>
              <div className="font-semibold text-slate-800">{r.full_name}</div>
              <div className="text-xs text-slate-500">
                {r.matric}
                {r.phone ? ` · ${r.phone}` : ""}
              </div>
            </div>
            <button onClick={() => remove(r.id)} className="text-xs font-semibold text-red-600 hover:underline">
              Remove
            </button>
          </div>
        ))}
      </div>
      {count > rows.length ? (
        <p className="mt-2 text-xs text-slate-500">Showing the first {rows.length} names.</p>
      ) : null}
    </Shell>
  );
}
