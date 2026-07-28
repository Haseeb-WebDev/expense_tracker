"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { LedgerDay, SessionPayload, User, UserBalanceSummary } from "@/lib/types";
import {
  DashboardHeader,
  EmptyState,
  LoadingScreen,
  TabBar,
} from "@/components/dashboard-shell";
import { ExpenseLedger } from "@/components/expense-ledger";
import { BalancePanel } from "@/components/balance-panel";
import { AddExpenseForm } from "@/components/add-expense-form";

export default function DashboardClient({
  session,
}: {
  session: SessionPayload;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"ledger" | "balances">("ledger");
  const [ledger, setLedger] = useState<LedgerDay[]>([]);
  const [summaries, setSummaries] = useState<UserBalanceSummary[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const isAdmin = session.role === "admin";

  const loadData = useCallback(async () => {
    setError("");
    try {
      const [expenseRes, balanceRes, usersRes] = await Promise.all([
        fetch("/api/expenses"),
        fetch("/api/balances"),
        fetch("/api/users"),
      ]);

      if (!expenseRes.ok || !balanceRes.ok || !usersRes.ok) {
        throw new Error("Failed to load dashboard data");
      }

      const expenseData = await expenseRes.json();
      const balanceData = await balanceRes.json();
      const usersData = await usersRes.json();

      setLedger(expenseData.ledger ?? []);
      setSummaries(balanceData.summaries ?? []);
      setUsers(usersData.users ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadData();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadData]);

  async function handleLogout() {
    await fetch("/api/auth/session", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  if (loading) return <LoadingScreen />;

  const mySummary = summaries.find((s) => s.user.id === session.userId);

  return (
    <div className="min-h-dvh pb-4">
      <DashboardHeader session={session} onLogout={handleLogout} />

      {!isAdmin && mySummary && (
        <div className="mx-auto grid max-w-lg grid-cols-2 gap-2 px-4 pt-4">
          <div className="card p-3">
            <p className="text-[0.65rem] font-bold uppercase tracking-[0.12em] text-ink-muted">
              Difference
            </p>
            <p className="font-display mt-1 text-xl text-ink">
              {mySummary.netExpense >= 0 ? "+" : "-"}
              Rs. {Math.abs(mySummary.netExpense).toLocaleString()}
            </p>
          </div>
          <div className="card p-3">
            <p className="text-[0.65rem] font-bold uppercase tracking-[0.12em] text-ink-muted">
              Balance
            </p>
            <p className="font-display mt-1 text-xl text-teal">
              Rs. {mySummary.poolBalance.toLocaleString()}
            </p>
          </div>
        </div>
      )}

      <TabBar active={tab} onChange={setTab} isAdmin={isAdmin} />

      {error && (
        <div className="mx-4 mt-4 rounded-xl bg-rose/10 px-4 py-3 text-sm text-rose">
          {error}
        </div>
      )}

      {tab === "ledger" ? (
        ledger.length > 0 ? (
          <ExpenseLedger ledger={ledger} />
        ) : (
          <EmptyState
            title="No expenses yet"
            body={
              isAdmin
                ? "Tap the button below to log your first shared expense."
                : "Expenses will appear here once the admin logs them."
            }
          />
        )
      ) : (
        <BalancePanel
          summaries={summaries}
          currentUserId={session.userId}
          isAdmin={isAdmin}
          onRefresh={loadData}
        />
      )}

      {isAdmin && tab === "ledger" && users.length > 0 && (
        <AddExpenseForm users={users} onCreated={loadData} />
      )}

      {isAdmin && (
        <div className="mx-4 mt-4">
          <Link href="/admin/data" className="btn btn-secondary w-full">
            Open bulk data tools
          </Link>
        </div>
      )}
    </div>
  );
}
