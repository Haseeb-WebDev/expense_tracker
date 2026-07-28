"use client";

import { useState } from "react";
import type { User, UserBalanceSummary } from "@/lib/types";
import { formatMoney } from "@/lib/format";
import { StatPill } from "./dashboard-shell";

interface Props {
  summaries: UserBalanceSummary[];
  currentUserId: string;
  isAdmin: boolean;
  onRefresh: () => Promise<void>;
}

export function BalancePanel({
  summaries,
  currentUserId,
  isAdmin,
  onRefresh,
}: Props) {
  const [selectedUserId, setSelectedUserId] = useState(currentUserId);
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const visibleSummaries = isAdmin
    ? summaries
    : summaries.filter((s) => s.user.id === currentUserId);

  const selected =
    summaries.find((s) => s.user.id === selectedUserId) ?? visibleSummaries[0];
  const adminUsers = summaries.map((summary) => summary.user);

  async function runAction(action: string, payload?: Record<string, unknown>) {
    if (!selected) return;
    setLoading(action);
    setError("");
    setMessage("");

    try {
      const res = await fetch("/api/balances", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          userId: selected.user.id,
          amount: amount ? Number(amount) : undefined,
          description: description || undefined,
          ...payload,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Action failed");

      setAmount("");
      setDescription("");
      setMessage("Balance updated.");
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action failed");
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="space-y-4 px-4 pb-28 pt-2">
      {visibleSummaries.map((summary) => {
        const isSelf = summary.user.id === currentUserId;
        const tone =
          summary.netExpense > 0
            ? "positive"
            : summary.netExpense < 0
              ? "negative"
              : "neutral";

        return (
          <article
            key={summary.user.id}
            className={`card p-4 ${isAdmin ? "cursor-pointer" : ""} ${
              selected?.user.id === summary.user.id && isAdmin
                ? "ring-2 ring-teal/30"
                : ""
            }`}
            onClick={() => isAdmin && setSelectedUserId(summary.user.id)}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-xl text-ink">
                  {summary.user.name}
                  {isSelf ? " (You)" : ""}
                </h3>
                <p className="text-xs uppercase tracking-[0.14em] text-ink-muted">
                  {summary.user.role === "admin" ? "Admin" : "Member"}
                </p>
              </div>
              {summary.debt > 0 && (
                <span className="chip chip-negative">
                  Owes {formatMoney(summary.debt)}
                </span>
              )}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <StatPill label="Paid Out" value={summary.totalPaid} />
              <StatPill label="Should Pay" value={summary.totalOwed} />
              <StatPill
                label="Difference"
                value={summary.netExpense}
                tone={tone}
              />
              <StatPill label="Balance" value={summary.poolBalance} />
            </div>
          </article>
        );
      })}

      {isAdmin && selected && (
        <section className="card space-y-4 p-4">
          <div>
            <p className="label">Admin actions for {selected.user.name}</p>
            <p className="text-sm text-ink-muted">
              Manage the independent balance separately from daily expense
              splits.
            </p>
          </div>

          <div className="space-y-2">
            <label className="label">Target user</label>
            <BalancePanelUsersSelect
              users={adminUsers}
              selectedId={selectedUserId}
              onChange={setSelectedUserId}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min="0"
              step="0.01"
              placeholder="Amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="input"
            />
            <input
              type="text"
              placeholder="Note (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input"
            />
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              onClick={() => runAction("add")}
              disabled={!!loading}
              className="btn btn-primary"
            >
              {loading === "add" ? "Saving…" : "Add to balance"}
            </button>
            <button
              onClick={() => runAction("cash")}
              disabled={!!loading}
              className="btn btn-amber"
            >
              {loading === "cash" ? "Saving…" : "Add cash entry"}
            </button>
            <button
              onClick={() => runAction("deduct")}
              disabled={!!loading}
              className="btn btn-secondary"
            >
              {loading === "deduct" ? "Saving…" : "Deduct from balance"}
            </button>
            <button
              onClick={() => runAction("deduct_debt")}
              disabled={!!loading || selected.debt <= 0}
              className="btn btn-secondary disabled:opacity-40"
            >
              {loading === "deduct_debt"
                ? "Settling…"
                : "Settle debt from balance"}
            </button>
          </div>

          {selected.debt > 0 && (
            <p className="text-sm text-ink-muted">
              Outstanding expense debt: {formatMoney(selected.debt)}. Balance
              available: {formatMoney(selected.poolBalance)}.
            </p>
          )}

          {error && (
            <p className="rounded-xl bg-rose/10 px-3 py-2 text-sm text-rose">
              {error}
            </p>
          )}
          {message && (
            <p className="rounded-xl bg-teal/10 px-3 py-2 text-sm text-teal-deep">
              {message}
            </p>
          )}
        </section>
      )}
    </div>
  );
}

export function BalancePanelUsersSelect({
  users,
  selectedId,
  onChange,
}: {
  users: User[];
  selectedId: string;
  onChange: (id: string) => void;
}) {
  return (
    <select
      value={selectedId}
      onChange={(e) => onChange(e.target.value)}
      className="input"
    >
      {users.map((user) => (
        <option key={user.id} value={user.id}>
          {user.name}
        </option>
      ))}
    </select>
  );
}
