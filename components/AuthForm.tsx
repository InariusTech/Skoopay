"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { Btn, Card, ErrorBox, Field, Logo, inputCls } from "@/components/ui";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");
    if (mode === "signup" && password.length < 8) {
      setError("Use a password with at least 8 characters.");
      return;
    }
    setBusy(true);
    const sb = supabase();
    if (mode === "signup") {
      const { data, error: err } = await sb.auth.signUp({ email: email.trim(), password });
      setBusy(false);
      if (err) return setError(err.message);
      if (data.session) return router.replace("/dashboard");
      setNotice("Account created. Check your email and open the confirmation link, then log in.");
    } else {
      const { error: err } = await sb.auth.signInWithPassword({ email: email.trim(), password });
      setBusy(false);
      if (err) return setError(err.message);
      router.replace("/dashboard");
    }
  }

  return (
    <div className="mx-auto w-full max-w-md flex-1 px-4 py-10">
      <div className="mb-6 text-center">
        <Link href="/">
          <Logo />
        </Link>
        <h1 className="mt-4 text-2xl font-extrabold text-navy">
          {mode === "signup" ? "Set up your student body" : "Welcome back"}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {mode === "signup"
            ? "Create your treasurer account. It takes a minute."
            : "Log in to manage your levies and payments."}
        </p>
      </div>
      <Card>
        <form onSubmit={submit} className="space-y-4">
          <Field label="Email">
            <input
              type="email"
              required
              autoComplete="email"
              className={inputCls}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </Field>
          <Field label="Password" hint={mode === "signup" ? "At least 8 characters." : undefined}>
            <input
              type="password"
              required
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              className={inputCls}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </Field>
          <ErrorBox message={error} />
          {notice ? (
            <div className="rounded-lg border border-brand/30 bg-brand-soft px-3 py-2 text-sm text-brand-dark">
              {notice}
            </div>
          ) : null}
          <Btn type="submit" disabled={busy} className="w-full">
            {busy ? "Please wait..." : mode === "signup" ? "Create account" : "Log in"}
          </Btn>
          {mode === "signup" ? (
            <p className="text-center text-xs text-slate-500">
              By creating an account you accept our{" "}
              <Link href="/terms" className="underline">
                Terms
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="underline">
                Privacy notice
              </Link>
              .
            </p>
          ) : null}
        </form>
      </Card>
      <p className="mt-4 text-center text-sm text-slate-600">
        {mode === "signup" ? (
          <>
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-brand-dark hover:underline">
              Log in
            </Link>
          </>
        ) : (
          <>
            New here?{" "}
            <Link href="/signup" className="font-semibold text-brand-dark hover:underline">
              Create an account
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
