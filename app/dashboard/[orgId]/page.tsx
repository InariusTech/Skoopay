"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRequireUser } from "@/lib/useUser";
import type { Levy, LevyStat, Org } from "@/lib/types";
import { dateShort, naira } from "@/lib/format";
import { Shell } from "@/components/Shell";
import { Badge, Card, ErrorBox, LinkBtn, Spinner } from "@/components/ui";

export default function OrgPage() {
  const { orgId } = useParams<{ orgId: string }>();
  const { ready } = useRequireUser();
  const [org, setOrg] = useState<Org | null>(null);
  const [levies, setLevies] = useState<Levy[]>([]);
  const [stats, setStats] = useState<Record<string, LevyStat>>({});
  const [rosterCount, setRosterCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!ready) return;
    const sb = supabase();
    Promise.all([
      sb.from("organisations").select("*").eq("id", orgId).single(),
      sb.from("levies").select("*").eq("org_id", orgId).order("created_at", { ascending: false }),
      sb.rpc("levy_stats", { p_org: orgId }),
      sb.from("roster").select("id", { count: "exact", head: true }).eq("org_id", orgId),
    ]).then(([o, l, s, r]) => {
      const firstError = o.error || l.error || s.error || r.error;
      if (firstError) setError(firstError.message);
      setOrg((o.data as Org) ?? null);
      setLevies((l.data ?? []) as Levy[]);
      const map: Record<string, LevyStat> = {};
      ((s.data ?? []) as LevyStat[]).forEach((x) => (map[x.levy_id] = x));
      setStats(map);
      setRosterCount(r.count ?? 0);
      setLoading(false);
    });
  }, [ready, orgId]);

  const totalConfirmed = Object.values(stats).reduce((a, s) => a + Number(s.confirmed_sum), 0);
  const totalPending = Object.values(stats).reduce((a, s) => a + Number(s.pending_count), 0);

  return (
    <Shell back={{ href: "/dashboard", label: "Your student bodies" }}>
      {loading ? <Spinner /> : null}
      <ErrorBox message={error} />
      {org ? (
        <>
          <h1 className="text-2xl font-extrabold text-navy">{org.name}</h1>
          <p className="text-sm text-slate-600">
            {org.institution} &middot; pays into {org.bank_name} {org.account_number}
          </p>

          <div className="mt-4 grid grid-cols-3 gap-3">
            <Card className="!p-3 text-center">
              <div className="text-lg font-extrabold text-brand-dark sm:text-2xl">{naira(totalConfirmed)}</div>
              <div className="text-xs text-slate-500">Confirmed</div>
            </Card>
            <Card className="!p-3 text-center">
              <div className="text-lg font-extrabold text-amber-700 sm:text-2xl">{totalPending}</div>
              <div className="text-xs text-slate-500">To review</div>
            </Card>
            <Card className="!p-3 text-center">
              <div className="text-lg font-extrabold text-navy sm:text-2xl">{rosterCount}</div>
              <div className="text-xs text-slate-500">On student list</div>
            </Card>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <LinkBtn href={`/dashboard/${orgId}/levies/new`}>New levy</LinkBtn>
            <LinkBtn href={`/dashboard/${orgId}/roster`} variant="ghost">
              Student list
            </LinkBtn>
          </div>

          <h2 className="mt-8 text-lg font-extrabold text-navy">Levies</h2>
          <div className="mt-3 space-y-3">
            {levies.length === 0 && !loading ? (
              <Card className="text-center text-sm text-slate-600">
                No levies yet. Create one to get a payment link you can share.
              </Card>
            ) : null}
            {levies.map((l) => {
              const s = stats[l.id];
              const paid = Number(s?.confirmed_count ?? 0);
              const pending = Number(s?.pending_count ?? 0);
              const pct = rosterCount > 0 ? Math.min(100, Math.round((paid / rosterCount) * 100)) : 0;
              return (
                <Link key={l.id} href={`/dashboard/${orgId}/levies/${l.id}`} className="block">
                  <Card className="transition-shadow hover:shadow-md">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-bold text-navy">{l.title}</div>
                        <div className="text-sm text-slate-600">
                          {naira(l.amount_ngn)}
                          {l.deadline ? ` · due ${dateShort(l.deadline)}` : ""}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        {l.is_active ? <Badge tone="green">Open</Badge> : <Badge>Closed</Badge>}
                        {pending > 0 ? <Badge tone="amber">{pending} to review</Badge> : null}
                      </div>
                    </div>
                    <div className="mt-3 text-sm text-slate-700">
                      <strong>{paid}</strong> paid &middot; {naira(Number(s?.confirmed_sum ?? 0))} confirmed
                      {rosterCount > 0 ? ` · ${pct}% of your list` : ""}
                    </div>
                    {rosterCount > 0 ? (
                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-brand" style={{ width: `${pct}%` }} />
                      </div>
                    ) : null}
                  </Card>
                </Link>
              );
            })}
          </div>
        </>
      ) : null}
    </Shell>
  );
}
