import { user as userTable, item as itemTable, cartItem as cartTable, favorite as favoriteTable, order as orderTable, orderItem as orderItemTable } from "@/db/schema";

export interface DBUser {
  id: string;
  name: string;
  email: string;
  role: string;
  password?: string;
  image?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DBItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl: string;
  rating: number;
  stock: number;
  gradient?: string;
  badge?: string | null;
  reviewsCount?: number;
}

export interface DBCartItem {
  id: string;
  userId: string;
  itemId: string;
  quantity: number;
}

export interface DBFavorite {
  id: string;
  userId: string;
  itemId: string;
}

export interface DBOrder {
  id: string;
  userId: string;
  totalPrice: number;
  status: string;
  paymentId?: string;
  paymentOrderId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DBOrderItem {
  id: string;
  orderId: string;
  itemId: string;
  quantity: number;
  price: number;
}

// 6 Seed items with exact fields as the schema
export const SEED_ITEMS: DBItem[] = [
  {
    id: "item-1",
    name: "Aura Pro Wireless Headphones",
    category: "Audio",
    price: 299.00,
    rating: 5.0,
    description: "Hybrid active noise cancelling paired with custom 40mm transducers for audiophile performance.",
    imageUrl: "/headphones.png",
    stock: 50,
    gradient: "from-indigo-500 to-purple-600",
    badge: "Best Seller",
    reviewsCount: 1248,
  },
  {
    id: "item-2",
    name: "Chronos Smart Sports Watch",
    category: "Wearables",
    price: 199.00,
    rating: 4.8,
    description: "Ample 14-day battery life, dual-band GPS, and comprehensive bioanalytics tracking stats.",
    imageUrl: "/watch.png",
    stock: 120,
    gradient: "from-cyan-500 to-blue-600",
    badge: "Trending",
    reviewsCount: 856,
  },
  {
    id: "item-3",
    name: "Apex Handcrafted Leather Wallet",
    category: "Accessories",
    price: 79.00,
    rating: 4.7,
    description: "Premium full-grain Italian leather, RFID shielding, and signature slim-profile pockets.",
    imageUrl: "/wallet.png",
    stock: 200,
    gradient: "from-amber-500 to-orange-600",
    reviewsCount: 2321,
  },
  {
    id: "item-4",
    name: "ErgoFit Pro Office Chair",
    category: "Office",
    price: 449.00,
    rating: 4.9,
    description: "Dynamic adaptive lumbar support, 4D adjustable armrests, and premium breathable mesh weave.",
    imageUrl: "/chair.png",
    stock: 15,
    gradient: "from-slate-600 to-gray-800",
    badge: "Limited Stock",
    reviewsCount: 423,
  },
  {
    id: "item-5",
    name: "Vista Compact Smart Projector",
    category: "Audio",
    price: 349.00,
    rating: 4.6,
    description: "Native 1080p projection, built-in cinema sound system, and smart Android TV integration.",
    imageUrl: "/projector.png",
    stock: 30,
    gradient: "from-rose-500 to-pink-600",
    badge: "New Launch",
    reviewsCount: 312,
  },
  {
    id: "item-6",
    name: "Stellar Smart Ambient Lamp",
    category: "Home",
    price: 59.00,
    rating: 4.5,
    description: "16 million colors syncing, smart wake schedule, and Alexa plus HomeKit compatibility.",
    imageUrl: "/lamp.png",
    stock: 75,
    gradient: "from-emerald-500 to-teal-600",
    reviewsCount: 1567,
  }
];

// Global in-memory simulations for server-side mocks when Neon is not connected
interface MockDatabase {
  users: DBUser[];
  cartItems: DBCartItem[];
  favorites: DBFavorite[];
  orders: DBOrder[];
  orderItems: DBOrderItem[];
}

const globalForMock = globalThis as unknown as { mockDB?: MockDatabase };

if (!globalForMock.mockDB) {
  globalForMock.mockDB = {
    users: [],
    cartItems: [],
    favorites: [],
    orders: [],
    orderItems: [],
  };
}

export const mockDB = globalForMock.mockDB;

// Helper to determine if we can use real Neon database
export function isDBConnected() {
  const url = process.env.DATABASE_URL;
  return url && url !== "NP" && url.startsWith("postgres");
}
