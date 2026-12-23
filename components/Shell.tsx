"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { supabase } from "@/lib/supabase";
import { Logo } from "@/components/ui";
import { SiteFooter } from "@/components/SiteFooter";

/** Header and container for signed in pages. */
export function Shell({ children, back }: { children: ReactNode; back?: { href: string; label: string } }) {
  const router = useRouter();
  async function signOut() {
    await supabase().auth.signOut();
    router.replace("/login");
  }
  return (
    <div className="flex-1">
      <header className="border-b border-slate-200 bg-white print:hidden">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <Link href="/dashboard" aria-label="Skoopay home">
            <Logo />
          </Link>
          <button onClick={signOut} className="text-sm font-semibold text-slate-500 hover:text-slate-800">
            Sign out
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-6">
        {back ? (
          <Link href={back.href} className="mb-4 inline-block text-sm font-semibold text-brand-dark hover:underline">
            &larr; {back.label}
          </Link>
        ) : null}
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}

/** Light header for public pages (payers). */
export function PublicShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex-1">
      <header className="border-b border-slate-200 bg-white print:hidden">
        <div className="mx-auto flex max-w-xl items-center justify-between px-4 py-3">
          <Link href="/" aria-label="Skoopay home">
            <Logo />
          </Link>
          <span className="text-xs text-slate-500">Campus payments</span>
        </div>
      </header>
      <main className="mx-auto max-w-xl px-4 py-6">{children}</main>
      <SiteFooter />
    </div>
  );
}
