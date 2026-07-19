import { NextResponse } from "next/server";
import { mockDB, isDBConnected } from "@/lib/store";
import { db } from "@/db";
import { favorite as favoriteTable, item as itemTable } from "@/db/schema";
import { eq, and } from "drizzle-orm";

// Get user favorites
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    if (isDBConnected()) {
      const items = await db
        .select({
          id: favoriteTable.id,
          itemId: favoriteTable.itemId,
          name: itemTable.name,
          price: itemTable.price,
          category: itemTable.category,
          imageUrl: itemTable.imageUrl,
          description: itemTable.description,
          rating: itemTable.rating,
        })
        .from(favoriteTable)
        .leftJoin(itemTable, eq(favoriteTable.itemId, itemTable.id))
        .where(eq(favoriteTable.userId, userId));

      const formatted = items.map(i => ({
        id: i.itemId, // return standard item structure
        name: i.name || "",
        price: parseFloat(i.price || "0"),
        category: i.category || "",
        imageUrl: i.imageUrl || "",
        description: i.description || "",
        rating: parseFloat(i.rating || "0"),
      }));

      return NextResponse.json(formatted);
    } else {
      const favs = mockDB.favorites.filter(f => f.userId === userId);
      const items = await fetch(new URL("/app/api/items", request.url).href).then(r => r.json());

      const formatted = favs.map(f => {
        return items.find((itm: any) => itm.id === f.itemId);
      }).filter(i => i !== undefined);

      return NextResponse.json(formatted);
    }
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// Toggle favorites (POST)
export async function POST(request: Request) {
  try {
    const { userId, itemId } = await request.json();

    if (!userId || !itemId) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    if (isDBConnected()) {
      // Find existing
      const existing = await db
        .select()
        .from(favoriteTable)
        .where(and(eq(favoriteTable.userId, userId), eq(favoriteTable.itemId, itemId)))
        .limit(1);

      if (existing.length > 0) {
        await db.delete(favoriteTable).where(eq(favoriteTable.id, existing[0].id));
        return NextResponse.json({ isFavorite: false });
      } else {
        const favId = "fav-" + Math.random().toString(36).substring(2, 9);
        await db.insert(favoriteTable).values({
          id: favId,
          userId,
          itemId,
        });
        return NextResponse.json({ isFavorite: true });
      }
    } else {
      const idx = mockDB.favorites.findIndex(f => f.userId === userId && f.itemId === itemId);
      if (idx > -1) {
        mockDB.favorites.splice(idx, 1);
        return NextResponse.json({ isFavorite: false });
      } else {
        mockDB.favorites.push({
          id: "fav-" + Math.random().toString(36).substring(2, 9),
          userId,
          itemId,
        });
        return NextResponse.json({ isFavorite: true });
      }
    }
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
