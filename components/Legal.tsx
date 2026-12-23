import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/ui";
import { SiteFooter } from "@/components/SiteFooter";

export function LegalPage({ title, updated, children }: { title: string; updated?: string; children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <Link href="/" aria-label="Skoopay home">
            <Logo />
          </Link>
          <Link href="/login" className="text-sm font-semibold text-slate-500 hover:text-slate-800">
            Log in
          </Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">
        <h1 className="text-3xl font-extrabold text-navy">{title}</h1>
        {updated ? <p className="mt-1 text-xs text-slate-500">Last updated {updated}</p> : null}
        <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-700 [&_h2]:mt-8 [&_h2]:text-lg [&_h2]:font-extrabold [&_h2]:text-navy [&_li]:ml-5 [&_li]:list-disc [&_a]:font-semibold [&_a]:text-brand-dark [&_a]:underline">
          {children}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
