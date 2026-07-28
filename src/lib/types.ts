export type UserRole = "admin" | "member";

export interface User {
  id: string;
  name: string;
  slug: string;
  role: UserRole;
  created_at: string;
}

export interface Expense {
  id: string;
  title: string;
  description: string | null;
  amount: number;
  paid_by: string;
  expense_date: string;
  created_at: string;
  paid_by_user?: User;
  splits?: ExpenseSplit[];
}

export interface ExpenseSplit {
  id: string;
  expense_id: string;
  user_id: string;
  share_amount: number;
  user?: User;
}

export interface BalanceTransaction {
  id: string;
  user_id: string;
  amount: number;
  type: "add" | "deduct" | "cash";
  description: string | null;
  created_at: string;
}

export interface UserBalanceSummary {
  user: User;
  totalPaid: number;
  totalOwed: number;
  netExpense: number;
  poolBalance: number;
  debt: number;
}

export interface SessionPayload {
  userId: string;
  slug: string;
  name: string;
  role: UserRole;
}

export interface LedgerDay {
  date: string;
  expenses: Expense[];
  dayTotal: number;
}
