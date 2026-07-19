import { NextResponse } from "next/server";
import { mockDB, isDBConnected } from "@/lib/store";
import { db } from "@/db";
import { order as orderTable, orderItem as orderItemTable, cartItem as cartTable, item as itemTable } from "@/db/schema";
import { eq } from "drizzle-orm";

// Get user orders
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    if (isDBConnected()) {
      // Find orders
      const ordersResult = await db.select().from(orderTable).where(eq(orderTable.userId, userId));

      const orders = [];
      for (const ord of ordersResult) {
        // Query items for each order
        const itemsResult = await db
          .select({
            id: orderItemTable.id,
            itemId: orderItemTable.itemId,
            quantity: orderItemTable.quantity,
            price: orderItemTable.price,
            name: itemTable.name,
            imageUrl: itemTable.imageUrl,
            gradient: itemTable.gradient,
            stock: itemTable.stock,
          })
          .from(orderItemTable)
          .leftJoin(itemTable, eq(orderItemTable.itemId, itemTable.id))
          .where(eq(orderItemTable.orderId, ord.id));

        orders.push({
          id: ord.id,
          totalPrice: parseFloat(ord.totalPrice),
          status: ord.status,
          createdAt: ord.createdAt.toISOString(),
          items: itemsResult.map(i => ({
            id: i.itemId,
            name: i.name || "",
            imageUrl: i.imageUrl || "",
            gradient: i.gradient || "from-indigo-500 to-purple-600",
            quantity: i.quantity,
            price: parseFloat(i.price),
          }))
        });
      }

      // Sort by date desc
      orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      return NextResponse.json(orders);
    } else {
      const userOrders = mockDB.orders.filter(o => o.userId === userId);
      const items = await fetch(new URL("/app/api/items", request.url).href).then(r => r.json());

      const orders = userOrders.map(o => {
        const orderItems = mockDB.orderItems.filter(oi => oi.orderId === o.id);
        const detailedItems = orderItems.map(oi => {
          const product = items.find((itm: any) => itm.id === oi.itemId);
          return {
            id: oi.itemId,
            name: product?.name || "",
            imageUrl: product?.imageUrl || "",
            gradient: product?.gradient || "",
            quantity: oi.quantity,
            price: oi.price,
          };
        });

        return {
          id: o.id,
          totalPrice: o.totalPrice,
          status: o.status,
          createdAt: o.createdAt,
          items: detailedItems,
        };
      });

      orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      return NextResponse.json(orders);
    }
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// Create order (Checkout) - with Razorpay payment support
export async function POST(request: Request) {
  try {
    const { userId, cartItems, paymentId, paymentOrderId, paymentStatus } = await request.json();

    if (!userId || !cartItems || !Array.isArray(cartItems) || cartItems.length === 0) {
      return NextResponse.json({ error: "Missing details" }, { status: 400 });
    }

    // Calculate total price
    const subtotal = cartItems.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
    const discount = subtotal > 300 ? subtotal * 0.1 : 0;
    const total = subtotal - discount;

    const orderId = "ord-" + Math.random().toString(36).substring(2, 9);

    const updatedStatus = paymentStatus === "paid" ? "confirmed" : "processing";

    if (isDBConnected()) {
      // 1. Insert order with payment info
      await db.insert(orderTable).values({
        id: orderId,
        userId,
        totalPrice: total.toFixed(2),
        status: updatedStatus,
        paymentId: paymentId || null,
        paymentOrderId: paymentOrderId || null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // 2. Insert order items
      for (const item of cartItems) {
        await db.insert(orderItemTable).values({
          id: "oi-" + Math.random().toString(36).substring(2, 9),
          orderId,
          itemId: item.product.id,
          quantity: item.quantity,
          price: item.product.price.toFixed(2),
        });
      }

      // 3. Clear cart in DB
      await db.delete(cartTable).where(eq(cartTable.userId, userId));

      return NextResponse.json({ id: orderId, success: true });
    } else {
      // 1. Insert order with payment info
      mockDB.orders.push({
        id: orderId,
        userId,
        totalPrice: parseFloat(total.toFixed(2)),
        status: updatedStatus,
        paymentId: paymentId || null,
        paymentOrderId: paymentOrderId || null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      // 2. Insert order items
      for (const item of cartItems) {
        mockDB.orderItems.push({
          id: "oi-" + Math.random().toString(36).substring(2, 9),
          orderId,
          itemId: item.product.id,
          quantity: item.quantity,
          price: item.product.price,
        });
      }

      // 3. Clear cart in mock DB
      mockDB.cartItems = mockDB.cartItems.filter(c => c.userId !== userId);

      return NextResponse.json({ id: orderId, success: true });
    }
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// direct buy items
