"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FLATMATES, type FlatmateSlug } from "@/lib/config";

export default function LoginPage() {
  const router = useRouter();
  const [slug, setSlug] = useState<FlatmateSlug>("haseeb");
  const [passphrase, setPassphrase] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, passphrase }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Login failed");
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Could not connect. Check your network.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-5 py-10">
      <div className="animate-rise mb-8 text-center">
        <p className="text-sm font-bold uppercase tracking-[0.24em] text-teal">
          Flat Ledger
        </p>
        <h1 className="font-display mt-3 text-4xl leading-tight text-ink">
          Shared expenses,
          <br />
          settled simply.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted">
          Log in with your passphrase to view the flat&apos;s ledger and your
          balance.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="card animate-rise space-y-5 p-6"
        style={{ animationDelay: "80ms" }}
      >
        <div>
          <label htmlFor="member" className="label">
            Who are you?
          </label>
          <select
            id="member"
            value={slug}
            onChange={(e) => setSlug(e.target.value as FlatmateSlug)}
            className="input appearance-none"
          >
            {FLATMATES.map((member) => (
              <option key={member.slug} value={member.slug}>
                {member.name}
                {member.role === "admin" ? " (Admin)" : ""}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="passphrase" className="label">
            Passphrase
          </label>
          <input
            id="passphrase"
            type="password"
            value={passphrase}
            onChange={(e) => setPassphrase(e.target.value)}
            className="input"
            placeholder="Enter your secret phrase"
            autoComplete="current-password"
            required
          />
        </div>

        {error && (
          <div className="rounded-xl border border-rose/20 bg-rose/10 px-4 py-3 text-sm text-rose">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading || !passphrase}
          className="btn btn-primary w-full disabled:opacity-50"
        >
          {loading ? "Signing in…" : "Enter flat ledger"}
        </button>
      </form>

      <p
        className="animate-rise mt-6 text-center text-xs leading-relaxed text-ink-muted"
        style={{ animationDelay: "160ms" }}
      >
        Haseeb · Mudassir · Adeel · Talha
      </p>
    </main>
  );
}
