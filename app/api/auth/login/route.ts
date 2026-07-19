import { NextResponse } from "next/server";
import { mockDB, isDBConnected } from "@/lib/store";
import { db } from "@/db";
import { user as userTable } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const emailLower = email.toLowerCase().trim();

    if (isDBConnected()) {
      const match = await db.select().from(userTable).where(eq(userTable.email, emailLower)).limit(1);
      if (match.length === 0 || match[0].password !== password) {
        return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
      }

      return NextResponse.json({
        id: match[0].id,
        name: match[0].name,
        email: match[0].email,
        role: match[0].role
      });
    } else {
      // Mock db verification
      const match = mockDB.users.find(u => u.email === emailLower && u.password === password);
      if (!match) {
        return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
      }

      return NextResponse.json({
        id: match.id,
        name: match.name,
        email: match.email,
        role: match.role
      });
    }
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
