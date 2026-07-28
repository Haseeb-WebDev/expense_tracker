"use client";

import { useMemo, useState } from "react";
import type { User } from "@/lib/types";

export function AdminDataTools({ users }: { users: User[] }) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [debugLog, setDebugLog] = useState<string[]>([]);

  const knownSlugs = useMemo(() => users.map((user) => user.slug).join(", "), [users]);

  async function runAction(action: "bulk-create" | "clear" = "bulk-create") {
    if (action === "clear") {
      const confirmed = window.confirm(
        "This will permanently delete all expenses, splits, and balance transactions. Continue?"
      );
      if (!confirmed) return;
    }

    setLoading(true);
    setError("");
    setMessage("");
    setDebugLog([]);

    try {
      if (action === "clear") {
        setDebugLog(["Starting clear action"]);
        const res = await fetch("/api/admin/data", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "clear" }),
        });
        const data = await res.json();
        setDebugLog([`Response status: ${res.status}`, `Response body: ${JSON.stringify(data)}`]);
        if (!res.ok) throw new Error(data.error || "Failed to clear data");
        setMessage(
          `Cleared ${data.expensesDeleted} expenses, ${data.splitsDeleted} splits, and ${data.balancesDeleted} balance entries.`
        );
        return;
      }

      const entries = text
        .split(/\n+/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const parts = line.split("|");
          if (parts.length < 4) {
            throw new Error(`Invalid line: ${line}`);
          }

          const [title, amount, paidBy, splitWithRaw, date] = parts;
          const splitWith = splitWithRaw
            .split(",")
            .map((value) => value.trim())
            .filter(Boolean);

          return {
            title: title.trim(),
            amount: Number(amount),
            paidBy: paidBy.trim(),
            splitWith,
            expenseDate: date?.trim() || undefined,
            description: undefined,
          };
        });

      if (!entries.length) throw new Error("No valid import rows found");

      setDebugLog(["Starting bulk import"]);
      const res = await fetch("/api/admin/data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "bulk-create", entries }),
      });
      const data = await res.json();
      setDebugLog((current) => [
        ...current,
        `Response status: ${res.status}`,
        `Response body: ${JSON.stringify(data)}`,
      ]);
      if (!res.ok) throw new Error(data.error || "Failed to import data");
      setMessage(`Imported ${data.created.length} expenses.`);
      setText("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-dvh bg-[var(--paper)] px-4 py-8 text-ink">
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <p className="text-[0.7rem] font-bold uppercase tracking-[0.2em] text-teal">
            Admin tools
          </p>
          <h1 className="font-display text-3xl text-ink">Database bulk actions</h1>
          <p className="mt-2 text-sm text-ink-muted">
            Clear test expenses or import larger real data in bulk.
          </p>
        </div>

        <div className="card space-y-4 p-4">
          <div className="flex gap-2">
            <button onClick={() => runAction("clear")} className="btn btn-rose">
              Clear data
            </button>
            <button onClick={() => runAction("bulk-create")} className="btn btn-primary">
              Bulk import
            </button>
          </div>

          <div className="space-y-3">
              <p className="text-sm text-ink-muted">
                Paste rows in this format: title|amount|paidBySlug|splitWithSlugsCommaSeparated|date(optional)
              </p>
              <p className="text-xs text-ink-muted">Known slugs: {knownSlugs}</p>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="input min-h-48 w-full font-mono text-sm"
                placeholder={`Groceries|120|haseeb|mudassir,adeel|2026-07-15\nRent|900|adeel|haseeb,mudassir,talha|2026-07-01`}
              />
              <button onClick={() => runAction("bulk-create")} disabled={loading} className="btn btn-primary">
                {loading ? "Importing…" : "Import expenses"}
              </button>
            </div>

          {error && (
            <p className="rounded-xl bg-rose/10 px-3 py-2 text-sm text-rose">{error}</p>
          )}
          {message && (
            <p className="rounded-xl bg-teal/10 px-3 py-2 text-sm text-teal-deep">
              {message}
            </p>
          )}
          {debugLog.length > 0 && (
            <div className="rounded-xl border border-[var(--line)] bg-[rgba(244,239,230,0.5)] p-3">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-ink-muted">
                Debug output
              </p>
              <pre className="mt-2 whitespace-pre-wrap break-words text-xs text-ink">
                {debugLog.join("\n")}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
