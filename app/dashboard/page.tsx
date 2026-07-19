"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  ShoppingBag,
  Heart,
  User,
  Clock,
  ArrowLeft,
  LogOut,
  ChevronRight,
  Package,
  Calendar,
  CheckCircle2,
  Trash2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { toast } from "sonner";

interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  imageUrl: string;
  gradient: string;
  badge?: string;
  description?: string;
  rating?: number;
  reviewsCount?: number;
}

interface Order {
  id: string;
  totalPrice: number;
  status: string;
  createdAt: string;
  items: {
    id: string;
    name: string;
    imageUrl: string;
    gradient: string;
    quantity: number;
    price: number;
  }[];
}

export default function DashboardPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [favorites, setFavorites] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Load user session
  useEffect(() => {
    const rawUser = localStorage.getItem("user");
    if (!rawUser) {
      toast.error("Please log in to view dashboard.");
      router.push("/auth/login");
      return;
    }
    const loggedUser = JSON.parse(rawUser);
    setCurrentUser(loggedUser);
    
    // Fetch data
    Promise.all([
      fetch(`/api/orders?userId=${loggedUser.id}`).then(r => r.ok ? r.json() : []),
      fetch(`/api/favorites?userId=${loggedUser.id}`).then(r => r.ok ? r.json() : [])
    ])
      .then(([ordersData, favsData]) => {
        setOrders(ordersData);
        setFavorites(favsData);
      })
      .catch((err) => toast.error("Failed to load dashboard logs."))
      .finally(() => setLoading(false));
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    window.dispatchEvent(new Event("storage"));
    toast.success("Successfully logged out.");
    router.push("/");
  };

  const removeFavorite = async (itemId: string) => {
    if (!currentUser) return;
    try {
      const res = await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUser.id, itemId }),
      });
      if (res.ok) {
        setFavorites(favorites.filter((f) => f.id !== itemId));
        toast.error("Item removed from favorites.");
      }
    } catch {
      toast.error("Could not toggle favorite status.");
    }
  };

  const addToCartDirect = async (product: any) => {
    if (!currentUser) return;
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUser.id, itemId: product.id, quantity: 1 }),
      });
      if (res.ok) {
        toast.success(`${product.name} added to cart!`);
        window.dispatchEvent(new Event("cartUpdated"));
      } else {
        toast.error("Failed to add item to cart.");
      }
    } catch {
      toast.error("Network error.");
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-500 font-sans">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-full border-4 border-indigo-650 border-t-transparent animate-spin" />
          <span className="text-xs font-semibold tracking-wide">Retrieving dashboard records...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900 font-sans pb-16">
      
      {/* Wave banner Header */}
      <header className="bg-slate-900 text-slate-100 py-10 px-4 shadow-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <Link href="/" className="h-10 w-10 hover:bg-slate-800 rounded-xl flex items-center justify-center text-slate-400 hover:text-white border border-slate-800 transition-colors">
              <ArrowLeft className="size-5" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black tracking-widest text-indigo-400 uppercase">LUMINA ESSENTIALS</span>
                <span className="bg-indigo-500/25 text-[10px] text-indigo-300 font-bold px-2 py-0.5 rounded-full capitalize">{currentUser?.role}</span>
              </div>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight mt-1">Hello, {currentUser?.name}</h1>
            </div>
          </div>
          
          <Button 
            onClick={handleLogout}
            variant="outline" 
            className="border-slate-850 hover:bg-red-950/20 hover:border-red-900 text-slate-300 hover:text-red-400 gap-2 rounded-xl"
          >
            <LogOut className="size-4" />
            Sign Out
          </Button>
        </div>
      </header>

      {/* Main Grid Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        <Tabs defaultValue="orders" className="space-y-6">
          <div className="border-b border-slate-200 pb-1">
            <TabsList className="bg-transparent gap-2 p-0 h-auto">
              <TabsTrigger 
                value="orders" 
                className="data-[state=active]:bg-white data-[state=active]:shadow-xs border border-transparent data-[state=active]:border-slate-200 px-4 py-2.5 rounded-xl text-sm font-bold text-slate-650 data-[state=active]:text-indigo-650 cursor-pointer"
              >
                <Package className="size-4 mr-2" />
                Orders History ({orders.length})
              </TabsTrigger>
              <TabsTrigger 
                value="favorites" 
                className="data-[state=active]:bg-white data-[state=active]:shadow-xs border border-transparent data-[state=active]:border-slate-200 px-4 py-2.5 rounded-xl text-sm font-bold text-slate-650 data-[state=active]:text-indigo-650 cursor-pointer"
              >
                <Heart className="size-4 mr-2 text-rose-500 fill-rose-500" />
                My Favorites ({favorites.length})
              </TabsTrigger>
              <TabsTrigger 
                value="profile" 
                className="data-[state=active]:bg-white data-[state=active]:shadow-xs border border-transparent data-[state=active]:border-slate-200 px-4 py-2.5 rounded-xl text-sm font-bold text-slate-650 data-[state=active]:text-indigo-650 cursor-pointer"
              >
                <User className="size-4 mr-2" />
                Account Profile
              </TabsTrigger>
            </TabsList>
          </div>

          {/* TAB 1: ORDERS */}
          <TabsContent value="orders" className="space-y-6">
            {orders.length === 0 ? (
              <div className="text-center py-20 bg-white border border-slate-100 rounded-3xl space-y-4">
                <div className="size-16 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center mx-auto">
                  <ShoppingBag className="size-8" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-lg">No orders placed yet</h3>
                  <p className="text-xs text-slate-500 mt-1 max-w-[280px] mx-auto">
                    Browse our premium inventory and place your first mock purchase request today.
                  </p>
                </div>
                <Link href="/" className="inline-block mt-2">
                  <Button className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl">Shop Now</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-6">
                {orders.map((ord) => (
                  <Card key={ord.id} className="border border-slate-150 bg-white shadow-xs rounded-3xl overflow-hidden">
                    <CardHeader className="p-6 bg-slate-50/50 border-b border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-extrabold text-slate-800">Order ID: #{ord.id.toUpperCase()}</span>
                          <span className="bg-emerald-100 text-emerald-700 text-[10px] uppercase font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                            <CheckCircle2 className="size-3" />
                            {ord.status}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <Calendar className="size-3.5" />
                            {new Date(ord.createdAt).toLocaleDateString("en-US", { dateStyle: "medium" })}
                          </span>
                        </div>
                      </div>
                      <div className="text-left sm:text-right">
                        <span className="text-[10px] font-bold text-slate-450 uppercase block">Grand Total</span>
                        <span className="text-lg font-black text-indigo-650">${ord.totalPrice.toFixed(2)}</span>
                      </div>
                    </CardHeader>
                    
                    <CardContent className="p-6 space-y-4">
                      {ord.items.map((item) => (
                        <div key={item.id} className="flex gap-4 items-center p-2.5 rounded-2xl hover:bg-slate-50 transition-colors">
                          <div className={`h-14 w-14 shrink-0 rounded-xl bg-gradient-to-br ${item.gradient} flex items-center justify-center font-bold text-white text-[9px] shadow-inner text-center p-1`}>
                            {item.imageUrl ? (
                              <img src={item.imageUrl} alt={item.name} className="h-full w-full object-contain" />
                            ) : (
                              item.name.split(" ")[0]
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-sm text-slate-800 truncate">{item.name}</h4>
                            <span className="text-xs text-slate-500">Qty: {item.quantity} × ${item.price.toFixed(2)}</span>
                          </div>
                          <span className="text-sm font-bold text-slate-850">${(item.quantity * item.price).toFixed(2)}</span>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* TAB 2: FAVORITES */}
          <TabsContent value="favorites" className="space-y-6">
            {favorites.length === 0 ? (
              <div className="text-center py-20 bg-white border border-slate-100 rounded-3xl space-y-4">
                <div className="size-16 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center mx-auto">
                  <Heart className="size-8 text-rose-450 fill-rose-100" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-lg">Your favorites list is empty</h3>
                  <p className="text-xs text-slate-500 mt-1 max-w-[280px] mx-auto">
                    Click the heart icon on any products to save them in your workspace dashboard.
                  </p>
                </div>
                <Link href="/" className="inline-block mt-2">
                  <Button className="bg-indigo-660 hover:bg-indigo-700 text-white rounded-xl">Browse Catalog</Button>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {favorites.map((product) => (
                  <Card key={product.id} className="relative group bg-white border border-slate-100 hover:shadow-md transition-all duration-300 rounded-3xl overflow-hidden flex flex-col justify-between">
                    
                    {/* Image block */}
                    <div className={`relative h-48 w-full bg-gradient-to-br ${product.gradient} overflow-hidden flex items-center justify-center`}>
                      <div className="absolute inset-0 bg-black/20 pointer-events-none" />
                      {product.imageUrl ? (
                        <img src={product.imageUrl} alt={product.name} className="h-32 w-32 object-contain drop-shadow-xl" />
                      ) : (
                        <span className="text-white font-extrabold text-xs">{product.name.split(" ")[0]}</span>
                      )}
                    </div>
                    
                    <CardHeader className="p-5 pb-0">
                      <span className="text-[10px] font-bold text-indigo-650 uppercase tracking-widest leading-none">{product.category}</span>
                      <h3 className="font-bold text-slate-800 text-base leading-snug mt-1">{product.name}</h3>
                    </CardHeader>

                    <div className="px-5 pt-2">
                      <span className="text-lg font-black text-slate-900">${product.price.toFixed(2)}</span>
                    </div>

                    <CardFooter className="p-5 pt-4 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between gap-3 mt-4">
                      {/* Delete static button */}
                      <button 
                        onClick={() => removeFavorite(product.id)}
                        className="h-9 w-9 border border-slate-200 hover:border-red-200 bg-white text-slate-450 hover:text-red-500 rounded-xl flex items-center justify-center transition-colors"
                        aria-label="Remove favorite"
                      >
                        <Trash2 className="size-4" />
                      </button>

                      {/* Add directly to cart */}
                      <Button
                        onClick={() => addToCartDirect(product)}
                        className="flex-1 h-9 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl cursor-pointer"
                      >
                        <ShoppingBag className="size-3.5 mr-1.5" />
                        Add to Bag
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* TAB 3: PROFILE */}
          <TabsContent value="profile" className="space-y-6">
            <Card className="border border-slate-150 bg-white shadow-xs rounded-3xl overflow-hidden max-w-xl mx-auto">
              <CardHeader className="p-8 border-b border-slate-100 text-center sm:text-left">
                <div className="size-20 bg-indigo-100 text-indigo-650 rounded-2xl flex items-center justify-center text-2xl font-black mb-4 mx-auto sm:mx-0">
                  {currentUser?.name.charAt(0).toUpperCase()}
                </div>
                <CardTitle className="text-xl font-extrabold tracking-tight text-slate-850">Your Profile Information</CardTitle>
                <CardDescription className="text-xs text-slate-400 mt-1">Manage your security and configurations.</CardDescription>
              </CardHeader>
              <CardContent className="p-8 space-y-5 text-sm">
                <div className="grid grid-cols-3 gap-2">
                  <span className="font-bold text-slate-500">Name:</span>
                  <span className="col-span-2 font-semibold text-slate-800">{currentUser?.name}</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <span className="font-bold text-slate-500">Email Address:</span>
                  <span className="col-span-2 font-semibold text-slate-850">{currentUser?.email}</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <span className="font-bold text-slate-500">Security Clearance:</span>
                  <span className="col-span-2 font-bold text-indigo-650 capitalize py-0.5 px-2 rounded-md bg-indigo-50 border border-indigo-100 w-fit">{currentUser?.role}</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <span className="font-bold text-slate-500">Account Created:</span>
                  <span className="col-span-2 text-slate-650">Today</span>
                </div>
              </CardContent>
              <CardFooter className="p-8 bg-slate-50/50 border-t border-slate-100 text-xs text-slate-500 justify-center">
                Lumina Essentials Dashboard system • SSL Secured Connection.
              </CardFooter>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

    </div>
  );
}
