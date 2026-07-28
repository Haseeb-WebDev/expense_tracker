"use client";

import type { LedgerDay } from "@/lib/types";
import { formatDate, formatMoney } from "@/lib/format";

export function ExpenseLedger({ ledger }: { ledger: LedgerDay[] }) {
  if (ledger.length === 0) {
    return null;
  }

  return (
    <div className="space-y-5 px-4 pb-28 pt-2">
      {ledger.map((day) => (
        <section key={day.date} className="animate-rise">
          <div className="mb-3 flex items-end justify-between">
            <div>
              <p className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-teal">
                {formatDate(day.date)}
              </p>
              <p className="text-xs text-ink-muted">
                {day.expenses.length} transaction
                {day.expenses.length === 1 ? "" : "s"}
              </p>
            </div>
            <p className="font-display text-lg text-amber">{formatMoney(day.dayTotal)}</p>
          </div>

          <div className="space-y-3">
            {day.expenses.map((expense) => {
              const splitCount = expense.splits?.length ?? 0;
              const paidByName =
                expense.paid_by_user?.name ??
                expense.splits?.find((s) => s.user_id === expense.paid_by)?.user
                  ?.name ??
                "Unknown";

              return (
                <article key={expense.id} className="card p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-ink">{expense.title}</h3>
                      {expense.description && (
                        <p className="mt-1 text-sm text-ink-muted">
                          {expense.description}
                        </p>
                      )}
                    </div>
                    <p className="shrink-0 font-display text-lg text-ink">
                      {formatMoney(Number(expense.amount))}
                    </p>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2 text-xs">
                    <span className="chip chip-neutral">Paid by {paidByName}</span>
                    <span className="chip chip-neutral">
                      Split {splitCount} way{splitCount === 1 ? "" : "s"}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
