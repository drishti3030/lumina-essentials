import { NextResponse } from "next/server";
import { mockDB, isDBConnected, SEED_ITEMS } from "@/lib/store";
import { db } from "@/db";
import { item as itemTable } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET() {
  try {
    if (isDBConnected()) {
      // Fetch items from real DB
      let items = await db.select().from(itemTable);

      // seed data to db 
      // if (items.length === 0) {
      //   await db.insert(itemTable).values(
      //     SEED_ITEMS.map((itm) => ({
      //       id: itm.id,
      //       name: itm.name,
      //       description: itm.description,
      //       price: itm.price.toString(),
      //       category: itm.category,
      //       imageUrl: itm.imageUrl,
      //       rating: itm.rating.toString(),
      //       stock: itm.stock,
      //     }))
      //   );
      //   items = await db.select().from(itemTable);
      // }
      // Convert pricing back to numbers
      const formatted = items.map(itm => ({
        ...itm,
        rating: parseFloat(itm.rating || "0"),
        price: parseFloat(itm.price)
      }));

      return NextResponse.json(formatted);
    }
  } catch (err: any) {
    console.log(err)
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { id, name, description, price, category, imageUrl, stock } = body;

    if (!name || !price || !category) {
      return NextResponse.json({ error: "Name, price, and category are required" }, { status: 400 });
    }

    if (isDBConnected()) {
      await db.insert(itemTable).values({
        id: id || `item-${Date.now()}`,
        name,
        description: description || "",
        price: price.toString(),
        category,
        imageUrl: imageUrl || "",
        stock: stock || 0,
      });

      const items = await db.select().from(itemTable);
      const newItem = items[items.length - 1];
      return NextResponse.json({
        ...newItem,
        price: parseFloat(newItem.price)
      }, { status: 201 });
    }
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, name, description, price, category, imageUrl, stock, rating, gradient, badge } = body;

    if (!id) {
      return NextResponse.json({ error: "Item ID is required" }, { status: 400 });
    }

    if (isDBConnected()) {
      const updateData: any = {};
      if (name !== undefined) updateData.name = name;
      if (description !== undefined) updateData.description = description;
      if (price !== undefined) updateData.price = price.toString();
      if (category !== undefined) updateData.category = category;
      if (imageUrl !== undefined) updateData.imageUrl = imageUrl;
      if (stock !== undefined) updateData.stock = stock;
      if (rating !== undefined) updateData.rating = rating.toString();
      if (gradient !== undefined) updateData.gradient = gradient;
      if (badge !== undefined) updateData.badge = badge;

      await db.update(itemTable).set(updateData).where(eq(itemTable.id, id));

      const updated = await db.select().from(itemTable).where(eq(itemTable.id, id));
      if (updated.length === 0) {
        return NextResponse.json({ error: "Item not found" }, { status: 404 });
      }
      return NextResponse.json({
        ...updated[0],
        price: parseFloat(updated[0].price),
        rating: parseFloat(updated[0].rating || "0"),
      });
    }
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Item ID is required" }, { status: 400 });
    }

    if (isDBConnected()) {
      await db.delete(itemTable).where(eq(itemTable.id, id));
      return NextResponse.json({ message: "Item deleted successfully" });
    }
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
