import { NextResponse } from "next/server";
import { requireSession } from "@/lib/api-auth";
import { getUsers } from "@/lib/data";

export async function GET() {
  const { error } = await requireSession();
  if (error) return error;

  try {
    const users = await getUsers();
    return NextResponse.json({ users });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load users";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
