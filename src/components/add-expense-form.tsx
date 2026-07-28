"use client";

import { useState } from "react";
import type { User } from "@/lib/types";
import { todayISO } from "@/lib/format";

interface Props {
  users: User[];
  onCreated: () => Promise<void>;
}

export function AddExpenseForm({ users, onCreated }: Props) {
  const allIds = users.map((u) => u.id);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [paidBy, setPaidBy] = useState(allIds[0] ?? "");
  const [splitWith, setSplitWith] = useState<string[]>(allIds);
  const [expenseDate, setExpenseDate] = useState(todayISO());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function toggleSplit(userId: string) {
    setSplitWith((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          amount: Number(amount),
          paidBy,
          splitWith,
          expenseDate,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add expense");

      setTitle("");
      setDescription("");
      setAmount("");
      setSplitWith(allIds);
      setExpenseDate(todayISO());
      setOpen(false);
      await onCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add expense");
    } finally {
      setLoading(false);
    }
  }

  if (!open) {
    return (
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--line)] bg-[rgba(255,252,247,0.96)] p-4 backdrop-blur-md">
        <button
          onClick={() => setOpen(true)}
          className="btn btn-primary mx-auto flex w-full max-w-lg"
        >
          + Log new expense
        </button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-40 flex items-end bg-black/30 sm:items-center sm:justify-center sm:p-4">
      <form
        onSubmit={handleSubmit}
        className="card max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-b-none p-5 sm:rounded-b-[1.25rem]"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-2xl text-ink">New expense</h2>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="btn btn-ghost"
          >
            Close
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="label" htmlFor="title">
              Title
            </label>
            <input
              id="title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input"
              placeholder="Groceries, utilities, rent…"
            />
          </div>

          <div>
            <label className="label" htmlFor="description">
              Description
            </label>
            <input
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input"
              placeholder="Optional details"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="amount">
                Amount
              </label>
              <input
                id="amount"
                type="number"
                min="0"
                step="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="input"
                placeholder="0"
              />
            </div>
            <div>
              <label className="label" htmlFor="date">
                Date
              </label>
              <input
                id="date"
                type="date"
                required
                value={expenseDate}
                onChange={(e) => setExpenseDate(e.target.value)}
                className="input"
              />
            </div>
          </div>

          <div>
            <label className="label" htmlFor="paidBy">
              Paid by
            </label>
            <select
              id="paidBy"
              value={paidBy}
              onChange={(e) => setPaidBy(e.target.value)}
              className="input"
            >
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <p className="label">Split with</p>
            <div className="grid grid-cols-2 gap-2">
              {users.map((user) => {
                const checked = splitWith.includes(user.id);
                return (
                  <label
                    key={user.id}
                    className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-3 text-sm ${
                      checked
                        ? "border-teal/30 bg-teal/8"
                        : "border-[var(--line)] bg-white"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleSplit(user.id)}
                      className="accent-teal"
                    />
                    {user.name}
                  </label>
                );
              })}
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-rose/10 px-3 py-2 text-sm text-rose">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || splitWith.length === 0}
            className="btn btn-primary w-full disabled:opacity-50"
          >
            {loading ? "Saving expense…" : "Save expense"}
          </button>
        </div>
      </form>
    </div>
  );
}
