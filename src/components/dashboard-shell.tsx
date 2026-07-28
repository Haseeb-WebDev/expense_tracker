"use client";

import type { SessionPayload } from "@/lib/types";
import { formatMoney } from "@/lib/format";

interface Props {
  session: SessionPayload;
  onLogout: () => void;
}

export function DashboardHeader({ session, onLogout }: Props) {
  return (
    <header className="sticky top-0 z-20 border-b border-[var(--line)] bg-[rgba(244,239,230,0.92)] backdrop-blur-md">
      <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-4">
        <div>
          <p className="text-[0.68rem] font-bold uppercase tracking-[0.22em] text-teal">
            Flat Ledger
          </p>
          <h1 className="font-display text-2xl text-ink">
            Hi, {session.name.split(" ")[0]}
          </h1>
        </div>
        <button onClick={onLogout} className="btn btn-ghost text-sm">
          Sign out
        </button>
      </div>
    </header>
  );
}

export function TabBar({
  active,
  onChange,
  isAdmin,
}: {
  active: "ledger" | "balances";
  onChange: (tab: "ledger" | "balances") => void;
  isAdmin: boolean;
}) {
  return (
    <div className="mx-auto grid max-w-lg grid-cols-2 gap-2 px-4 pt-4">
      {(["ledger", "balances"] as const).map((tab) => (
        <button
          key={tab}
          onClick={() => onChange(tab)}
          className={`btn rounded-2xl px-4 py-3 text-sm capitalize ${
            active === tab
              ? "bg-teal text-white"
              : "btn-secondary"
          }`}
        >
          {tab === "ledger" ? "Expenses" : "Balances"}
          {tab === "balances" && isAdmin ? " & Pool" : ""}
        </button>
      ))}
    </div>
  );
}

export function StatPill({
  label,
  value,
  tone = "neutral",
}: {
  label: string;
  value: number;
  tone?: "positive" | "negative" | "neutral";
}) {
  const chipClass =
    tone === "positive"
      ? "chip-positive"
      : tone === "negative"
        ? "chip-negative"
        : "chip-neutral";

  return (
    <div className="rounded-2xl border border-[var(--line)] bg-white/70 px-3 py-2">
      <p className="text-[0.65rem] font-bold uppercase tracking-[0.12em] text-ink-muted">
        {label}
      </p>
      <p className={`chip mt-1 ${chipClass}`}>{formatMoney(value)}</p>
    </div>
  );
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="card mx-4 mt-4 p-8 text-center">
      <p className="font-display text-xl text-ink">{title}</p>
      <p className="mt-2 text-sm leading-relaxed text-ink-muted">{body}</p>
    </div>
  );
}

export function LoadingScreen() {
  return (
    <div className="flex min-h-dvh items-center justify-center">
      <div className="text-center">
        <div className="mx-auto h-10 w-10 animate-pulse rounded-full bg-teal/20" />
        <p className="mt-4 text-sm text-ink-muted">Loading ledger…</p>
      </div>
    </div>
  );
}
