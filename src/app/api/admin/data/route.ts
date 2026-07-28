import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-auth";
import { bulkCreateExpenses, deleteAllExpenseData, getUsers } from "@/lib/data";

export async function POST(request: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await request.json();
    const action = body?.action;

    if (action === "clear") {
      const result = await deleteAllExpenseData();
      return NextResponse.json({ success: true, ...result });
    }

    if (action === "bulk-create") {
      const entries = Array.isArray(body?.entries) ? body.entries : [];
      if (!entries.length) {
        return NextResponse.json({ error: "No entries provided" }, { status: 400 });
      }

      const users = await getUsers();
      const lookup = new Map(users.map((user) => [user.slug, user.id]));
      const normalizedEntries = entries.map((entry: {
        title: string;
        description?: string;
        amount: number;
        paidBy: string;
        splitWith?: string[];
        expenseDate?: string;
      }) => {
        const paidById = lookup.get(String(entry.paidBy).trim());
        const splitWith = (entry.splitWith ?? [])
          .map((value: string) => String(value).trim())
          .map((slug) => lookup.get(slug))
          .filter(Boolean) as string[];

        if (!paidById) {
          throw new Error(`Unknown paid by slug: ${entry.paidBy}`);
        }
        if (!splitWith.length) {
          throw new Error(`No valid split users for entry: ${entry.title}`);
        }

        return {
          title: entry.title,
          description: entry.description,
          amount: Number(entry.amount),
          paidBy: paidById,
          splitWith,
          expenseDate: entry.expenseDate,
        };
      });

      const created = await bulkCreateExpenses(normalizedEntries);
      return NextResponse.json({ success: true, created });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Admin action failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
