"use client";

import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRequireUser } from "@/lib/useUser";
import type { Levy, LevyStat, Payment, PaymentEvent, PaymentStatus, UnpaidRow } from "@/lib/types";
import { copyText, dateShort, dateTime, downloadCsv, naira } from "@/lib/format";
import { Shell } from "@/components/Shell";
import { Badge, Btn, Card, ErrorBox, Spinner } from "@/components/ui";

type Tab = PaymentStatus | "unpaid";

export default function LevyPage() {
  const { orgId, levyId } = useParams<{ orgId: string; levyId: string }>();
  const { ready } = useRequireUser();
  const [levy, setLevy] = useState<Levy | null>(null);
  const [stat, setStat] = useState<LevyStat | null>(null);
  const [tab, setTab] = useState<Tab>("pending");
  const [payments, setPayments] = useState<Payment[]>([]);
  const [unpaid, setUnpaid] = useState<UnpaidRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [listLoading, setListLoading] = useState(false);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<Record<string, PaymentEvent[]>>({});

  const loadHeader = useCallback(async () => {
    const sb = supabase();
    const [l, s] = await Promise.all([
      sb.from("levies").select("*").eq("id", levyId).single(),
      sb.rpc("levy_stats", { p_org: orgId }),
    ]);
    if (l.error) setError(l.error.message);
    setLevy((l.data as Levy) ?? null);
    setStat(((s.data ?? []) as LevyStat[]).find((x) => x.levy_id === levyId) ?? null);
    setLoading(false);
  }, [levyId, orgId]);

  const loadList = useCallback(
    async (t: Tab) => {
      setListLoading(true);
      const sb = supabase();
      if (t === "unpaid") {
        const { data, error: err } = await sb.rpc("unpaid_roster", { p_levy: levyId });
        if (err) setError(err.message);
        setUnpaid((data ?? []) as UnpaidRow[]);
      } else {
        const { data, error: err } = await sb
          .from("payments")
          .select("*")
          .eq("levy_id", levyId)
          .eq("status", t)
          .order("created_at", { ascending: t === "pending" })
          .limit(200);
        if (err) setError(err.message);
        setPayments((data ?? []) as Payment[]);
      }
      setListLoading(false);
    },
    [levyId],
  );

  useEffect(() => {
    if (ready) loadHeader();
  }, [ready, loadHeader]);

  useEffect(() => {
    if (ready) loadList(tab);
  }, [ready, tab, loadList]);

  async function decide(p: Payment, status: "confirmed" | "rejected") {
    let reason: string | null = null;
    if (status === "rejected") {
      reason = window.prompt("Reason for rejecting (the student will see this):", "Payment not found in our account");
      if (reason === null) return;
    }
    setBusyId(p.id);
    setError("");
    const { error: err } = await supabase().rpc("decide_payment", {
      p_payment: p.id,
      p_status: status,
      p_reason: reason,
    });
    setBusyId("");
    if (err) return setError(err.message);
    await Promise.all([loadHeader(), loadList(tab)]);
  }

  async function viewProof(path: string) {
    const { data, error: err } = await supabase().storage.from("proofs").createSignedUrl(path, 300);
    if (err || !data) return setError(err?.message ?? "Could not open the proof.");
    window.open(data.signedUrl, "_blank", "noopener");
  }

  async function toggleHistory(id: string) {
    if (history[id]) {
      setHistory((h) => {
        const n = { ...h };
        delete n[id];
        return n;
      });
      return;
    }
    const { data, error: err } = await supabase()
      .from("payment_events")
      .select("id, action, note, actor, created_at")
      .eq("payment_id", id)
      .order("created_at");
    if (err) return setError(err.message);
    setHistory((h) => ({ ...h, [id]: (data ?? []) as PaymentEvent[] }));
  }

  async function toggleActive() {
    if (!levy) return;
    const { error: err } = await supabase().from("levies").update({ is_active: !levy.is_active }).eq("id", levy.id);
    if (err) return setError(err.message);
    loadHeader();
  }

  async function exportConfirmed() {
    setError("");
    const sb = supabase();
    const all: Payment[] = [];
    for (let from = 0; ; from += 1000) {
      const { data, error: err } = await sb
        .from("payments")
        .select("*")
        .eq("levy_id", levyId)
        .eq("status", "confirmed")
        .order("created_at")
        .range(from, from + 999);
      if (err) return setError(err.message);
      all.push(...((data ?? []) as Payment[]));
      if (!data || data.length < 1000) break;
    }
    downloadCsv(`${levy?.title ?? "levy"} - confirmed payments.csv`, [
      ["Receipt no", "Name", "Matric", "Phone", "Amount (NGN)", "Transfer date", "Sender bank", "Submitted", "Confirmed"],
      ...all.map((p) => [
        p.reference,
        p.payer_name,
        p.payer_matric,
        p.payer_phone,
        p.amount_ngn,
        p.transfer_date,
        p.sender_bank,
        dateTime(p.created_at),
        dateTime(p.decided_at),
      ]),
    ]);
  }

  function exportUnpaid() {
    downloadCsv(`${levy?.title ?? "levy"} - not paid.csv`, [
      ["Name", "Matric", "Phone"],
      ...unpaid.map((u) => [u.full_name, u.matric, u.phone]),
    ]);
  }

  const link = levy && typeof window !== "undefined" ? `${window.location.origin}/pay/${levy.code}` : "";
  const waText = levy ? `Pay ${levy.title} (${naira(levy.amount_ngn)}) here: ${link}` : "";

  const tabs: { id: Tab; label: string }[] = [
    { id: "pending", label: `To review${stat?.pending_count ? ` (${stat.pending_count})` : ""}` },
    { id: "confirmed", label: `Confirmed${stat?.confirmed_count ? ` (${stat.confirmed_count})` : ""}` },
    { id: "rejected", label: "Rejected" },
    { id: "unpaid", label: "Not paid" },
  ];

  return (
    <Shell back={{ href: `/dashboard/${orgId}`, label: "Back to levies" }}>
      {loading ? <Spinner /> : null}
      <ErrorBox message={error} />
      {levy ? (
        <>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-extrabold text-navy">{levy.title}</h1>
              <p className="text-sm text-slate-600">
                {naira(levy.amount_ngn)}
                {levy.deadline ? ` · due ${dateShort(levy.deadline)}` : ""}
              </p>
            </div>
            {levy.is_active ? <Badge tone="green">Open</Badge> : <Badge>Closed</Badge>}
          </div>

          <Card className="mt-4 space-y-3">
            <div className="text-sm font-bold text-navy">Payment link</div>
            <div className="break-all rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">{link}</div>
            <div className="flex flex-wrap gap-2">
              <Btn
                variant="dark"
                onClick={async () => {
                  if (await copyText(link)) {
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1500);
                  }
                }}
              >
                {copied ? "Copied" : "Copy link"}
              </Btn>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(waText)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
              >
                Share on WhatsApp
              </a>
              <Btn variant="ghost" onClick={toggleActive}>
                {levy.is_active ? "Close levy" : "Reopen levy"}
              </Btn>
            </div>
          </Card>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <Card className="!p-3 text-center">
              <div className="text-xl font-extrabold text-brand-dark">{naira(Number(stat?.confirmed_sum ?? 0))}</div>
              <div className="text-xs text-slate-500">{Number(stat?.confirmed_count ?? 0)} confirmed</div>
            </Card>
            <Card className="!p-3 text-center">
              <div className="text-xl font-extrabold text-amber-700">{Number(stat?.pending_count ?? 0)}</div>
              <div className="text-xs text-slate-500">waiting for your review</div>
            </Card>
          </div>

          <div className="mt-6 flex gap-1 overflow-x-auto border-b border-slate-200">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`whitespace-nowrap border-b-2 px-3 py-2 text-sm font-semibold ${
                  tab === t.id ? "border-brand text-brand-dark" : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="mt-4 space-y-3">
            {listLoading ? <Spinner /> : null}

            {tab !== "unpaid" && !listLoading && payments.length === 0 ? (
              <Card className="text-center text-sm text-slate-600">
                {tab === "pending" ? "Nothing to review right now." : `No ${tab} payments.`}
              </Card>
            ) : null}

            {tab !== "unpaid"
              ? payments.map((p) => (
                  <Card key={p.id}>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-bold text-slate-900">{p.payer_name}</div>
                        <div className="text-sm text-slate-600">
                          {p.payer_matric}
                          {p.payer_phone ? ` · ${p.payer_phone}` : ""}
                        </div>
                        <div className="mt-1 text-xs text-slate-500">
                          {dateTime(p.created_at)} &middot; {p.reference}
                        </div>
                        <div className="mt-1 text-xs text-slate-600">
                          Transfer date: {p.transfer_date ? dateShort(p.transfer_date) : "not given"}
                          {p.sender_bank ? ` · from ${p.sender_bank}` : ""}
                        </div>
                        {p.reject_reason ? (
                          <div className="mt-1 text-xs text-red-600">Reason: {p.reject_reason}</div>
                        ) : null}
                      </div>
                      <div className="text-right font-extrabold text-navy">{naira(p.amount_ngn)}</div>
                    </div>
                    {history[p.id] ? (
                      <ul className="mt-3 space-y-1 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
                        {history[p.id].map((ev) => (
                          <li key={ev.id}>
                            {dateTime(ev.created_at)}:{" "}
                            {ev.action === "submitted" ? "Student submitted" : ev.action === "confirmed" ? "Treasurer confirmed" : "Treasurer rejected"}
                            {ev.note ? ` (${ev.note})` : ""}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Btn variant="ghost" onClick={() => toggleHistory(p.id)}>
                        {history[p.id] ? "Hide history" : "History"}
                      </Btn>
                      {p.proof_path ? (
                        <Btn variant="ghost" onClick={() => viewProof(p.proof_path!)}>
                          View proof
                        </Btn>
                      ) : null}
                      {p.status === "pending" ? (
                        <>
                          <Btn disabled={busyId === p.id} onClick={() => decide(p, "confirmed")}>
                            Confirm
                          </Btn>
                          <Btn variant="danger" disabled={busyId === p.id} onClick={() => decide(p, "rejected")}>
                            Reject
                          </Btn>
                        </>
                      ) : null}
                      {p.status === "rejected" ? (
                        <Btn variant="ghost" disabled={busyId === p.id} onClick={() => decide(p, "confirmed")}>
                          Confirm instead
                        </Btn>
                      ) : null}
                    </div>
                  </Card>
                ))
              : null}

            {tab === "confirmed" && payments.length > 0 ? (
              <Btn variant="ghost" onClick={exportConfirmed}>
                Download confirmed payments (CSV)
              </Btn>
            ) : null}

            {tab === "unpaid" && !listLoading ? (
              unpaid.length === 0 ? (
                <Card className="text-center text-sm text-slate-600">
                  {Number(stat?.confirmed_count ?? 0) > 0
                    ? "Everyone on your student list has paid, or your list is empty."
                    : "Add your members under Student list to see who has not paid."}
                </Card>
              ) : (
                <>
                  <div className="text-sm font-semibold text-slate-700">{unpaid.length} students have not paid</div>
                  <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
                    {unpaid.map((u) => (
                      <div key={u.matric} className="px-4 py-2.5 text-sm">
                        <div className="font-semibold text-slate-800">{u.full_name}</div>
                        <div className="text-xs text-slate-500">
                          {u.matric}
                          {u.phone ? ` · ${u.phone}` : ""}
                        </div>
                      </div>
                    ))}
                  </div>
                  <Btn variant="ghost" onClick={exportUnpaid}>
                    Download list (CSV)
                  </Btn>
                </>
              )
            ) : null}
          </div>
        </>
      ) : null}
    </Shell>
  );
}
