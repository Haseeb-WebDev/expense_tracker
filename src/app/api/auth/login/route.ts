import { NextRequest, NextResponse } from "next/server";
import { createSession, setSessionCookie } from "@/lib/auth";
import { verifyPassphrase, type FlatmateSlug, FLATMATES } from "@/lib/config";
import { getUserBySlug } from "@/lib/data";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const slug = body.slug as FlatmateSlug;
    const passphrase = body.passphrase as string;

    if (!slug || !passphrase) {
      return NextResponse.json(
        { error: "Slug and passphrase are required" },
        { status: 400 }
      );
    }

    const flatmate = FLATMATES.find((f) => f.slug === slug);
    if (!flatmate) {
      return NextResponse.json({ error: "Invalid user" }, { status: 400 });
    }

    if (!verifyPassphrase(slug, passphrase)) {
      return NextResponse.json({ error: "Incorrect passphrase" }, { status: 401 });
    }

    const user = await getUserBySlug(slug);
    if (!user) {
      return NextResponse.json(
        {
          error:
            "User not found in database. Run supabase/schema.sql in your Supabase project first.",
        },
        { status: 503 }
      );
    }

    const token = await createSession({
      userId: user.id,
      slug: user.slug,
      name: user.name,
      role: user.role,
    });

    await setSessionCookie(token);

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        slug: user.slug,
        role: user.role,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Login failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
