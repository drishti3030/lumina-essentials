import { NextResponse } from "next/server";
import { mockDB, isDBConnected, SEED_ITEMS } from "@/lib/store";
import { db } from "@/db";
import { user as userTable } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST(request: Request) {
  try {
    const { name, email, password } = await request.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const emailLower = email.toLowerCase().trim();

    // Check if user already exists
    if (isDBConnected()) {
      const existing = await db.select().from(userTable).where(eq(userTable.email, emailLower)).limit(1);
      if (existing.length > 0) {
        return NextResponse.json({ error: "User already exists" }, { status: 400 });
      }

      // Create new user using Drizzle
      const userId = "usr-" + Math.random().toString(36).substring(2, 9);
      await db.insert(userTable).values({
        id: userId,
        name,
        email: emailLower,
        role: "customer",
        password, // In a real production app, password should be hashed (e.g. bcrypt)
        emailVerified: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      return NextResponse.json({
        id: userId,
        name,
        email: emailLower,
        role: "customer"
      });
    } else {
      // Mock db implementation
      const existing = mockDB.users.find(u => u.email === emailLower);
      if (existing) {
        return NextResponse.json({ error: "User already exists" }, { status: 400 });
      }

      const userId = "usr-" + Math.random().toString(36).substring(2, 9);
      const newUser = {
        id: userId,
        name,
        email: emailLower,
        role: "customer",
        password,
        image: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      mockDB.users.push(newUser);

      return NextResponse.json({
        id: userId,
        name,
        email: emailLower,
        role: "customer"
      });
    }
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
