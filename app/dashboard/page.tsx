"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRequireUser } from "@/lib/useUser";
import { ORG_TYPES, type Org } from "@/lib/types";
import { Shell } from "@/components/Shell";
import { Card, ErrorBox, LinkBtn, Spinner } from "@/components/ui";

export default function DashboardHome() {
  const { ready } = useRequireUser();
  const [orgs, setOrgs] = useState<Org[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!ready) return;
    supabase()
      .from("organisations")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data, error: err }) => {
        if (err) setError(err.message);
        else setOrgs((data ?? []) as Org[]);
      });
  }, [ready]);

  return (
    <Shell>
      <h1 className="text-2xl font-extrabold text-navy">Your student bodies</h1>
      <div className="mt-4 space-y-3">
        <ErrorBox message={error} />
        {!ready || (orgs === null && !error) ? <Spinner /> : null}
        {orgs && orgs.length === 0 ? (
          <Card className="text-center">
            <h2 className="text-lg font-bold text-navy">Set up your first student body</h2>
            <p className="mx-auto mt-1 max-w-sm text-sm text-slate-600">
              Add your union, faculty or department and the bank account that receives payments.
            </p>
            <LinkBtn href="/dashboard/new-org" className="mt-4">
              Set up now
            </LinkBtn>
          </Card>
        ) : null}
        {orgs?.map((o) => (
          <Link key={o.id} href={`/dashboard/${o.id}`} className="block">
            <Card className="transition-shadow hover:shadow-md">
              <div className="text-lg font-bold text-navy">{o.name}</div>
              <div className="text-sm text-slate-600">
                {o.institution} &middot; {ORG_TYPES.find((t) => t.value === o.org_type)?.label ?? o.org_type}
              </div>
            </Card>
          </Link>
        ))}
        {orgs && orgs.length > 0 ? (
          <LinkBtn href="/dashboard/new-org" variant="ghost">
            Add another student body
          </LinkBtn>
        ) : null}
      </div>
    </Shell>
  );
}
