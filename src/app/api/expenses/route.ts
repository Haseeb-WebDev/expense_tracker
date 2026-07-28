import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, requireSession } from "@/lib/api-auth";
import {
  createExpense,
  getBalanceSummaries,
  getExpenses,
  groupExpensesByDate,
} from "@/lib/data";

export async function GET() {
  const { error } = await requireSession();
  if (error) return error;

  try {
    const expenses = await getExpenses();
    return NextResponse.json({
      ledger: groupExpensesByDate(expenses),
      expenses,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load expenses";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await request.json();
    const { title, description, amount, paidBy, splitWith, expenseDate } = body;

    if (!title?.trim()) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }
    if (!amount || Number(amount) <= 0) {
      return NextResponse.json({ error: "Valid amount is required" }, { status: 400 });
    }
    if (!paidBy) {
      return NextResponse.json({ error: "Paid by is required" }, { status: 400 });
    }
    if (!Array.isArray(splitWith) || splitWith.length === 0) {
      return NextResponse.json(
        { error: "At least one person must be in the split" },
        { status: 400 }
      );
    }

    const expense = await createExpense({
      title: title.trim(),
      description: description?.trim(),
      amount: Number(amount),
      paidBy,
      splitWith,
      expenseDate,
    });

    const summaries = await getBalanceSummaries();

    return NextResponse.json({ expense, summaries }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create expense";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
