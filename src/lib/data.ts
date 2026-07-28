import { getSupabase } from "./supabase";
import type {
  BalanceTransaction,
  Expense,
  LedgerDay,
  User,
  UserBalanceSummary,
} from "./types";

export async function getUsers(): Promise<User[]> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .order("name");

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getUserBySlug(slug: string): Promise<User | null> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data;
}

export async function getExpenses(): Promise<Expense[]> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("expenses")
    .select(
      `
      *,
      paid_by_user:users!expenses_paid_by_fkey(*),
      splits:expense_splits(*, user:users(*))
    `
    )
    .order("expense_date", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as Expense[];
}

export function groupExpensesByDate(expenses: Expense[]): LedgerDay[] {
  const map = new Map<string, Expense[]>();

  for (const expense of expenses) {
    const date = expense.expense_date;
    const existing = map.get(date) ?? [];
    existing.push(expense);
    map.set(date, existing);
  }

  return Array.from(map.entries())
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([date, dayExpenses]) => ({
      date,
      expenses: dayExpenses,
      dayTotal: dayExpenses.reduce((sum, e) => sum + Number(e.amount), 0),
    }));
}

export async function createExpense(input: {
  title: string;
  description?: string;
  amount: number;
  paidBy: string;
  splitWith: string[];
  expenseDate?: string;
}): Promise<Expense> {
  const supabase = getSupabase();
  const splitCount = input.splitWith.length;

  if (splitCount === 0) {
    throw new Error("At least one person must be included in the split");
  }

  const shareAmount =
    Math.round((input.amount / splitCount) * 100) / 100;
  const expenseDate = input.expenseDate ?? new Date().toISOString().slice(0, 10);

  const { data: expense, error: expenseError } = await supabase
    .from("expenses")
    .insert({
      title: input.title,
      description: input.description || null,
      amount: input.amount,
      paid_by: input.paidBy,
      expense_date: expenseDate,
    })
    .select("*")
    .single();

  if (expenseError) throw new Error(expenseError.message);

  const splits = input.splitWith.map((userId) => ({
    expense_id: expense.id,
    user_id: userId,
    share_amount: shareAmount,
  }));

  const { error: splitError } = await supabase
    .from("expense_splits")
    .insert(splits);

  if (splitError) throw new Error(splitError.message);

  return expense as Expense;
}

async function deleteRowsByTable(table: "expense_splits" | "expenses" | "balance_transactions") {
  const supabase = getSupabase();
  const { data, error } = await supabase.from(table).select("id");

  if (error) throw new Error(error.message);

  const ids = (data ?? []).map((row) => row.id as string);
  if (!ids.length) return 0;

  const { error: deleteError } = await supabase.from(table).delete().in("id", ids);
  if (deleteError) throw new Error(deleteError.message);

  return ids.length;
}

export async function deleteAllExpenseData(): Promise<{
  expensesDeleted: number;
  splitsDeleted: number;
  balancesDeleted: number;
}> {
  const [splitsDeleted, expensesDeleted, balancesDeleted] = await Promise.all([
    deleteRowsByTable("expense_splits"),
    deleteRowsByTable("expenses"),
    deleteRowsByTable("balance_transactions"),
  ]);

  return {
    expensesDeleted,
    splitsDeleted,
    balancesDeleted,
  };
}

export async function bulkCreateExpenses(
  entries: Array<{
    title: string;
    description?: string;
    amount: number;
    paidBy: string;
    splitWith: string[];
    expenseDate?: string;
  }>
): Promise<Expense[]> {
  const created: Expense[] = [];

  for (const entry of entries) {
    created.push(
      await createExpense({
        title: entry.title,
        description: entry.description,
        amount: entry.amount,
        paidBy: entry.paidBy,
        splitWith: entry.splitWith,
        expenseDate: entry.expenseDate,
      })
    );
  }

  return created;
}

export async function getBalanceTransactions(): Promise<BalanceTransaction[]> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("balance_transactions")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function addBalanceTransaction(input: {
  userId: string;
  amount: number;
  type: "add" | "deduct" | "cash";
  description?: string;
}): Promise<BalanceTransaction> {
  const supabase = getSupabase();
  const signedAmount =
    input.type === "deduct" ? -Math.abs(input.amount) : Math.abs(input.amount);

  const { data, error } = await supabase
    .from("balance_transactions")
    .insert({
      user_id: input.userId,
      amount: signedAmount,
      type: input.type,
      description: input.description || null,
    })
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function getBalanceSummaries(): Promise<UserBalanceSummary[]> {
  const [users, expenses, transactions] = await Promise.all([
    getUsers(),
    getExpenses(),
    getBalanceTransactions(),
  ]);

  return users.map((user) => {
    let totalPaid = 0;
    let totalOwed = 0;

    for (const expense of expenses) {
      if (expense.paid_by === user.id) {
        totalPaid += Number(expense.amount);
      }
      const userSplit = expense.splits?.find((s) => s.user_id === user.id);
      if (userSplit) {
        totalOwed += Number(userSplit.share_amount);
      }
    }

    const poolBalance = transactions
      .filter((t) => t.user_id === user.id)
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const netExpense = totalPaid - totalOwed;
    const debt = netExpense < 0 ? Math.abs(netExpense) : 0;

    return {
      user,
      totalPaid,
      totalOwed,
      netExpense,
      poolBalance,
      debt,
    };
  });
}

export async function deductDebtFromPool(userId: string): Promise<void> {
  const summaries = await getBalanceSummaries();
  const summary = summaries.find((s) => s.user.id === userId);

  if (!summary) throw new Error("User not found");
  if (summary.debt <= 0) throw new Error("No outstanding expense debt");
  if (summary.poolBalance < summary.debt) {
    throw new Error("Insufficient pool balance to cover debt");
  }

  await addBalanceTransaction({
    userId,
    amount: summary.debt,
    type: "deduct",
    description: "Auto-deducted to settle expense debt",
  });
}
