import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, requireSession } from "@/lib/api-auth";
import {
  addBalanceTransaction,
  deductDebtFromPool,
  getBalanceSummaries,
  getBalanceTransactions,
} from "@/lib/data";

export async function GET() {
  const { error } = await requireSession();
  if (error) return error;

  try {
    const [summaries, transactions] = await Promise.all([
      getBalanceSummaries(),
      getBalanceTransactions(),
    ]);
    return NextResponse.json({ summaries, transactions });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load balances";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await request.json();
    const { action, userId, amount, description } = body;

    if (!userId) {
      return NextResponse.json({ error: "User is required" }, { status: 400 });
    }

    if (action === "deduct_debt") {
      await deductDebtFromPool(userId);
    } else if (action === "add") {
      if (!amount || Number(amount) <= 0) {
        return NextResponse.json({ error: "Valid amount is required" }, { status: 400 });
      }
      await addBalanceTransaction({
        userId,
        amount: Number(amount),
        type: "add",
        description,
      });
    } else if (action === "deduct") {
      if (!amount || Number(amount) <= 0) {
        return NextResponse.json({ error: "Valid amount is required" }, { status: 400 });
      }
      await addBalanceTransaction({
        userId,
        amount: Number(amount),
        type: "deduct",
        description,
      });
    } else if (action === "cash") {
      if (!amount || Number(amount) <= 0) {
        return NextResponse.json({ error: "Valid amount is required" }, { status: 400 });
      }
      await addBalanceTransaction({
        userId,
        amount: Number(amount),
        type: "cash",
        description: description || "Cash contribution",
      });
    } else {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    const summaries = await getBalanceSummaries();
    return NextResponse.json({ summaries });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Balance update failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
