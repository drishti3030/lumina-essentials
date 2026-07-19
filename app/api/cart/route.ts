import { NextResponse } from "next/server";
import { mockDB, isDBConnected } from "@/lib/store";
import { db } from "@/db";
import { cartItem as cartTable, item as itemTable } from "@/db/schema";
import { eq, and } from "drizzle-orm";

// Retrieve cart items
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
          id: cartTable.id,
          userId: cartTable.userId,
          itemId: cartTable.itemId,
          quantity: cartTable.quantity,
          name: itemTable.name,
          price: itemTable.price,
          category: itemTable.category,
          imageUrl: itemTable.imageUrl,
        })
        .from(cartTable)
        .leftJoin(itemTable, eq(cartTable.itemId, itemTable.id))
        .where(eq(cartTable.userId, userId));

      const formatted = items.map(i => ({
        id: i.id,
        quantity: i.quantity,
        product: {
          id: i.itemId,
          name: i.name || "",
          price: parseFloat(i.price || "0"),
          category: i.category || "",
          imageUrl: i.imageUrl || "",
        }
      }));

      return NextResponse.json(formatted);
    } else {
      // Mock items filter
      const userItems = mockDB.cartItems.filter(c => c.userId === userId);
      const items = await fetch(new URL("/app/api/items", request.url).href).then(r => r.json());

      const formatted = userItems.map(c => {
        const product = items.find((itm: any) => itm.id === c.itemId);
        return {
          id: c.id,
          quantity: c.quantity,
          product,
        };
      }).filter(c => c.product !== undefined);

      return NextResponse.json(formatted);
    }
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// Add/Update cart items
export async function POST(request: Request) {
  try {
    const { userId, itemId, quantity } = await request.json();

    if (!userId || !itemId || !quantity) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    if (isDBConnected()) {
      // Find existing
      const existing = await db
        .select()
        .from(cartTable)
        .where(and(eq(cartTable.userId, userId), eq(cartTable.itemId, itemId)))
        .limit(1);

      if (existing.length > 0) {
        // Update quantity
        const newQty = existing[0].quantity + quantity;
        if (newQty <= 0) {
          await db.delete(cartTable).where(eq(cartTable.id, existing[0].id));
        } else {
          await db
            .update(cartTable)
            .set({ quantity: newQty })
            .where(eq(cartTable.id, existing[0].id));
        }
      } else {
        // Create new
        const cartId = "crt-" + Math.random().toString(36).substring(2, 9);
        await db.insert(cartTable).values({
          id: cartId,
          userId,
          itemId,
          quantity,
        });
      }
      return NextResponse.json({ success: true });
    } else {
      // Mock
      const idx = mockDB.cartItems.findIndex(c => c.userId === userId && c.itemId === itemId);
      if (idx > -1) {
        const newQty = mockDB.cartItems[idx].quantity + quantity;
        if (newQty <= 0) {
          mockDB.cartItems.splice(idx, 1);
        } else {
          mockDB.cartItems[idx].quantity = newQty;
        }
      } else {
        mockDB.cartItems.push({
          id: "crt-" + Math.random().toString(36).substring(2, 9),
          userId,
          itemId,
          quantity,
        });
      }
      return NextResponse.json({ success: true });
    }
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// Update quantity directly (PUT)
export async function PUT(request: Request) {
  try {
    const { id, quantity } = await request.json();

    if (!id || quantity === undefined) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    if (isDBConnected()) {
      if (quantity <= 0) {
        await db.delete(cartTable).where(eq(cartTable.id, id));
      } else {
        await db.update(cartTable).set({ quantity }).where(eq(cartTable.id, id));
      }
      return NextResponse.json({ success: true });
    } else {
      const idx = mockDB.cartItems.findIndex(c => c.id === id);
      if (idx > -1) {
        if (quantity <= 0) {
          mockDB.cartItems.splice(idx, 1);
        } else {
          mockDB.cartItems[idx].quantity = quantity;
        }
      }
      return NextResponse.json({ success: true });
    }
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// Remove item (DELETE)
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const cartId = searchParams.get("id");

    if (!cartId) {
      return NextResponse.json({ error: "Missing cartId" }, { status: 400 });
    }

    if (isDBConnected()) {
      await db.delete(cartTable).where(eq(cartTable.id, cartId));
      return NextResponse.json({ success: true });
    } else {
      const idx = mockDB.cartItems.findIndex(c => c.id === cartId);
      if (idx > -1) {
        mockDB.cartItems.splice(idx, 1);
      }
      return NextResponse.json({ success: true });
    }
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
