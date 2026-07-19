import { pgTable, text, timestamp, boolean, integer, decimal } from "drizzle-orm/pg-core";

// Users Schema
export const user = pgTable("user", {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull().unique(),
    emailVerified: boolean("email_verified").default(false),
    image: text("image"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
    role: text("role").notNull().default("customer"), // 'customer' or 'admin'
    password: text("password").notNull(),
});

// Items Schema
export const item = pgTable("item", {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    description: text("description"),
    price: decimal("price", { precision: 10, scale: 2 }).notNull(),
    category: text("category").notNull(),
    imageUrl: text("image_url"),
    rating: decimal("rating", { precision: 3, scale: 2 }).default("0.00"),
    stock: integer("stock").notNull().default(0),
    gradient: text("gradient").default("from-indigo-500 to-purple-600"),
    badge: text("badge"),
    reviewsCount: integer("reviews_count").default(0),
    createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Cart Items Schema
export const cartItem = pgTable("cart_item", {
    id: text("id").primaryKey(),
    userId: text("user_id").references(() => user.id, { onDelete: "cascade" }).notNull(),
    itemId: text("item_id").references(() => item.id, { onDelete: "cascade" }).notNull(),
    quantity: integer("quantity").notNull().default(1),
    createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Favorites Schema
export const favorite = pgTable("favorite", {
    id: text("id").primaryKey(),
    userId: text("user_id").references(() => user.id, { onDelete: "cascade" }).notNull(),
    itemId: text("item_id").references(() => item.id, { onDelete: "cascade" }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Orders Schema
export const order = pgTable("order", {
    id: text("id").primaryKey(),
    userId: text("user_id").references(() => user.id, { onDelete: "cascade" }).notNull(),
    totalPrice: decimal("total_price", { precision: 10, scale: 2 }).notNull(),
    status: text("status").notNull().default("pending"), // pending, processing, confirmed, shipped, delivered, cancelled
    paymentId: text("payment_id"), // Razorpay payment ID
    paymentOrderId: text("payment_order_id"), // Razorpay order ID
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Order Items Schema
export const orderItem = pgTable("order_item", {
    id: text("id").primaryKey(),
    orderId: text("order_id").references(() => order.id, { onDelete: "cascade" }).notNull(),
    itemId: text("item_id").references(() => item.id, { onDelete: "cascade" }).notNull(),
    quantity: integer("quantity").notNull(),
    price: decimal("price", { precision: 10, scale: 2 }).notNull(),
});