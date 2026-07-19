"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShoppingBag,
  Search,
  Menu,
  Heart,
  User,
  Star,
  Trash2,
  Truck,
  ShieldCheck,
  RotateCcw,
  Headphones,
  Check,
  Sparkles,
  ShoppingBagIcon,
  LogOut,
  HeartIcon
} from "lucide-react";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
} from "@/components/ui/carousel";

import {
  Card,
  CardHeader,
  CardContent,
  CardFooter,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetTrigger,
} from "@/components/ui/sheet";

import RazorpayButton from "@/components/RazorpayButton";

import { toast } from "sonner";

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  rating: number;
  description: string;
  imageUrl: string;
  stock: number;
  gradient?: string;
  badge?: string | null;
  reviewsCount?: number;
}

interface CartItem {
  id?: string;
  product: Product;
  quantity: number;
}

export default function ECommerceLandingPage() {
  const router = useRouter();

  // Data States
  const [products, setProducts] = useState<Product[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);

  // UI States
  const [cart, setCart] = useState<CartItem[]>([]);
  const [favorites, setFavorites] = useState<Product[]>([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [isNewsletterSubscribed, setIsNewsletterSubscribed] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [addedItemEffect, setAddedItemEffect] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Categories list
  const categories = ["All", "Audio", "Wearables", "Accessories", "Office", "Home"];

  // 1. Initial Load: Auth state & Catalog
  useEffect(() => {
    // Load session user
    const checkUser = () => {
      const stored = localStorage.getItem("user");
      if (stored) {
        setCurrentUser(JSON.parse(stored));
      } else {
        setCurrentUser(null);
      }
    };
    checkUser();

    // Listen for storage updates
    window.addEventListener("storage", checkUser);
    window.addEventListener("cartUpdated", () => {
      // Reload cart if triggered from dashboard
      const stored = localStorage.getItem("user");
      if (stored) {
        const u = JSON.parse(stored);
        fetchCartAndFavs(u.id);
      }
    });

    // Fetch catalog
    fetch("/api/items")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        setProducts(data);
        setLoading(false);
      })
      .catch(() => {
        toast.error("Failed to load store catalog.");
        setLoading(false);
      });

    return () => {
      window.removeEventListener("storage", checkUser);
    };
  }, []);

  // 2. Fetch cart & favorites for logged user
  const fetchCartAndFavs = async (userId: string) => {
    try {
      const [cartRes, favsRes] = await Promise.all([
        fetch(`/api/cart?userId=${userId}`),
        fetch(`/api/favorites?userId=${userId}`)
      ]);

      if (cartRes.ok) {
        const cartData = await cartRes.json();
        setCart(cartData);
      }
      if (favsRes.ok) {
        const favsData = await favsRes.json();
        setFavorites(favsData);
      }
    } catch {
      console.error("Error synchronizing session data.");
    }
  };

  useEffect(() => {
    if (currentUser) {
      fetchCartAndFavs(currentUser.id);
    } else {
      setCart([]);
      setFavorites([]);
    }
  }, [currentUser]);

  // Filtered catalog
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory =
        activeCategory === "All" || product.category === activeCategory;
      const matchesSearch =
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery, products]);

  // Cart operations
  const handleAddToCart = async (product: Product) => {
    if (!currentUser) {
      toast.warning("Please sign up or log in to add items to your cart.");
      router.push("/auth/signup");
      return;
    }

    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: currentUser.id,
          itemId: product.id,
          quantity: 1
        })
      });

      if (res.ok) {
        fetchCartAndFavs(currentUser.id);

        // Animation effect
        setAddedItemEffect(product.id);
        setTimeout(() => setAddedItemEffect(null), 1000);

        toast.success(`${product.name} added to cart!`);
      } else {
        toast.error("Failed to update cart.");
      }
    } catch {
      toast.error("Network issue.");
    }
  };

  const handleUpdateQuantity = async (cartId: string, quantity: number) => {
    if (!currentUser) return;
    try {
      const res = await fetch("/api/cart", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: cartId, quantity })
      });

      if (res.ok) {
        fetchCartAndFavs(currentUser.id);
      } else {
        toast.error("Could not update item quantity.");
      }
    } catch {
      toast.error("Network error.");
    }
  };

  const handleRemoveFromCart = async (cartId: string) => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/cart?id=${cartId}`, {
        method: "DELETE"
      });

      if (res.ok) {
        fetchCartAndFavs(currentUser.id);
        toast.error("Item removed from cart");
      }
    } catch {
      toast.error("Failed to remove item.");
    }
  };

  // Favorites logic
  const handleToggleFavorite = async (product: Product) => {
    if (!currentUser) {
      toast.warning("Please log in to manage your favorites.");
      router.push("/auth/login");
      return;
    }

    try {
      const res = await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: currentUser.id,
          itemId: product.id
        })
      });

      if (res.ok) {
        const result = await res.json();
        fetchCartAndFavs(currentUser.id);
        if (result.isFavorite) {
          toast.success(`Bookmarked ${product.name}!`);
        } else {
          toast.error(`Removed ${product.name} from favorites.`);
        }
      }
    } catch {
      toast.error("Error managing favorites.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    setCurrentUser(null);
    setCart([]);
    setFavorites([]);
    toast.success("Logged out successfully.");
  };

  const handleSubscribeNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail || !newsletterEmail.includes("@")) {
      toast.error("Please enter a valid email address.");
      return;
    }
    setIsNewsletterSubscribed(true);
    toast.success("Successfully subscribed to VIP newsletter!");
  };

  // Helper calculations
  const totalCartItems = cart.reduce((total, item) => total + item.quantity, 0);
  const totalPrice = cart.reduce((total, item) => total + item.product.price * item.quantity, 0);
  const couponDiscount = totalPrice > 300 ? totalPrice * 0.1 : 0;
  const finalPrice = totalPrice - couponDiscount;

  return (
    <div className="flex flex-col min-h-screen bg-slate-50/50 text-slate-900 font-sans antialiased overflow-x-hidden">

      {/* Top Banner Promo */}
      <div className="bg-slate-900 text-slate-100 text-xs py-2 px-4 text-center font-medium sticky top-0 z-55 flex items-center justify-center gap-2">
        <span className="bg-indigo-505 text-[10px] text-white bg-indigo-600 uppercase px-1.5 py-0.5 rounded-sm font-semibold tracking-wider animate-pulse">Offers</span>
        <span>Get 10% Off on orders above $300 + Free Worldwide Shipping! Valid today.</span>
      </div>

      {/* Header (Nav Bar) */}
      <header className="sticky top-[32px] z-50 w-full backdrop-blur-md bg-white/75 border-b border-slate-100 shadow-sm transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">

          {/* Logo & Brand */}
          <Link href="/" className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-md shadow-indigo-200">
              <Sparkles className="size-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-700 to-purple-700 tracking-tight leading-none">
                LUMINA
              </span>
              <span className="text-[10px] font-medium tracking-widest uppercase text-slate-500 pt-0.5">
                ESSENTIALS
              </span>
            </div>
          </Link>

          {/* Search bar Desktop */}
          <div className="hidden md:flex items-center relative max-w-md w-full">
            <span className="absolute left-3.5 text-slate-400">
              <Search className="size-4" />
            </span>
            <input
              type="text"
              placeholder="Search premium goods..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 pl-10 pr-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm transition-all shadow-inner/5"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 text-xs bg-slate-200/75 hover:bg-slate-200 text-slate-500 px-1.5 py-0.5 rounded cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          {/* Right utilities (Cart, Profile, Wishlist) */}
          <div className="flex items-center gap-2">

            {/* Favorites Drawer (Sheet) */}
            <Sheet>
              <SheetTrigger
                render={
                  <button className="relative h-10 w-10 hover:bg-slate-50 rounded-full flex items-center justify-center text-slate-650 hover:text-rose-500 transition-colors cursor-pointer border border-transparent hover:border-slate-100" />
                }
              >
                <Heart className={`size-5 ${favorites.length > 0 ? "fill-rose-500 text-rose-500" : ""}`} />
                {favorites.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-rose-600 text-white min-w-4 h-4 flex items-center justify-center text-[9px] font-bold rounded-full border border-white">
                    {favorites.length}
                  </span>
                )}
              </SheetTrigger>
              <SheetContent className="w-full sm:max-w-md flex flex-col h-full bg-white p-0">
                <SheetHeader className="p-6 border-b border-slate-100">
                  <SheetTitle className="text-lg font-bold flex items-center gap-2">
                    <HeartIcon className="size-5 text-rose-500 fill-rose-500" />
                    My Favorites
                  </SheetTitle>
                  <SheetDescription className="text-xs text-slate-500">
                    Your bookmarked products for this session.
                  </SheetDescription>
                </SheetHeader>

                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  {favorites.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center gap-4 py-12">
                      <div className="h-16 w-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-400">
                        <Heart className="size-8" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-800">No bookmarks</h4>
                        <p className="text-xs text-slate-500 mt-1 max-w-[240px]">
                          Like items in the gallery to save them in this list.
                        </p>
                      </div>
                    </div>
                  ) : (
                    favorites.map((fav) => (
                      <div key={fav.id} className="flex gap-4 p-3 bg-slate-50/70 border border-slate-100 rounded-xl hover:bg-slate-50 transition-colors">
                        <div className={`h-14 w-14 shrink-0 rounded-lg bg-gradient-to-br ${(fav as any).gradient || 'from-indigo-500 to-purple-600'} flex items-center justify-center overflow-hidden shadow-inner`}>
                          {fav.imageUrl ? (
                            <img src={fav.imageUrl} alt={fav.name} className="h-full w-full object-contain" />
                          ) : (
                            <span className="font-bold text-white text-[10px] text-center">{fav.name.split(" ")[0]}</span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h5 className="font-bold text-sm text-slate-800 leading-tight truncate">{fav.name}</h5>
                          <span className="text-[11px] text-indigo-650 font-bold block mt-0.5">${fav.price.toFixed(2)}</span>
                          <div className="flex gap-2 mt-2">
                            <Button
                              onClick={() => { handleAddToCart(fav); }}
                              className="h-7 px-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-bold rounded-lg cursor-pointer"
                            >
                              Add to Bag
                            </Button>
                            <Button
                              onClick={() => { handleToggleFavorite(fav); }}
                              variant="outline"
                              className="h-7 px-2 border-slate-200 text-slate-500 hover:text-rose-500 text-[10px] rounded-lg"
                            >
                              Remove
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </SheetContent>
            </Sheet>

            {/* Profile Dropdown Simulation */}
            {currentUser ? (
              <div className="flex items-center gap-1">
                <Link href="/dashboard">
                  <Button variant="ghost" className="text-slate-700 hover:text-indigo-600 rounded-xl text-xs font-bold gap-2 px-3 border border-slate-200/50 bg-white">
                    <User className="size-4 text-indigo-600" />
                    Hi, {currentUser.name.split(" ")[0]}
                  </Button>
                </Link>
                <Button
                  onClick={handleLogout}
                  variant="ghost"
                  size="icon"
                  aria-label="Logout"
                  className="text-slate-400 hover:text-red-500 rounded-full h-10 w-10 flex items-center justify-center"
                >
                  <LogOut className="size-4.5" />
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <Link href="/auth/login">
                  <Button variant="ghost" className="text-slate-650 font-bold text-xs rounded-xl px-3 hover:text-indigo-650">
                    Log In
                  </Button>
                </Link>
                <Link href="/auth/signup">
                  <Button className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl px-3 cursor-pointer">
                    Sign Up
                  </Button>
                </Link>
              </div>
            )}

            {/* Shopping Cart Drawer Sheet - Amazon/Flipkart style */}
            <Sheet>
              <SheetTrigger
                render={
                  <button className="relative group/cart-btn h-10 px-3.5 rounded-xl border border-slate-100 bg-white hover:bg-slate-50 hover:border-slate-200 flex items-center gap-2 shadow-sm transition-all focus:outline-none cursor-pointer duration-300 font-sans" />
                }
              >
                <span className="relative">
                  <ShoppingBag className="size-5 text-slate-700 group-hover/cart-btn:text-orange-500 transition-colors" />
                  {totalCartItems > 0 && (
                    <span className="absolute -top-2.5 -right-2.5 bg-orange-500 text-white min-w-5 h-5 flex items-center justify-center text-[10px] font-bold rounded-full px-1 border-2 border-white shadow-sm scale-110 transition-transform">
                      {totalCartItems}
                    </span>
                  )}
                </span>
                <span className="hidden sm:inline text-xs font-bold text-slate-700 group-hover/cart-btn:text-orange-500 transition-colors">
                  ${finalPrice.toFixed(2)}
                </span>
              </SheetTrigger>
              <SheetContent className="w-full sm:max-w-md flex flex-col h-full bg-white p-0">
                <SheetHeader className="p-6 border-b border-slate-100">
                  <SheetTitle className="text-lg font-bold flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <ShoppingBagIcon className="size-5 text-orange-500" />
                      Shopping Cart
                    </span>
                    {cart.length > 0 && (
                      <span className="text-sm font-semibold text-slate-500 bg-slate-50 px-2.5 py-1 rounded-lg">
                        {totalCartItems} {totalCartItems === 1 ? 'item' : 'items'}
                      </span>
                    )}
                  </SheetTitle>
                  <SheetDescription className="text-xs text-slate-500">
                    {cart.length > 0 
                      ? `Free shipping on orders over $150.00`
                      : `Your cart is empty. Add items to get started.`}
                  </SheetDescription>
                </SheetHeader>

                {/* Cart Items List */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3">
                  {cart.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center gap-4 py-12">
                      <div className="h-20 w-20 bg-slate-50 rounded-full flex items-center justify-center text-slate-300">
                        <ShoppingBag className="size-10" />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-800 text-lg">Your cart is empty</h4>
                        <p className="text-xs text-slate-500 mt-1 max-w-[220px]">
                          Looks like you haven&apos;t added anything yet. Browse our collection!
                        </p>
                      </div>
                      <Link href="/">
                        <Button className="mt-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl">
                          Shop Now
                        </Button>
                      </Link>
                    </div>
                  ) : (
                    cart.map((item) => (
                      <div key={item.id} className="flex gap-3 p-3 bg-white border border-slate-100 rounded-xl hover:shadow-sm transition-all duration-200 group/cartitem">
                        {/* Product Image */}
                        <Link href={`/items/${item.product.id}`} className={`h-20 w-20 shrink-0 rounded-xl bg-gradient-to-br ${item.product.gradient || 'from-indigo-500 to-purple-600'} overflow-hidden flex items-center justify-center shadow-inner relative`}>
                          {item.product.imageUrl ? (
                            <img src={item.product.imageUrl} alt={item.product.name} className="h-4/5 w-4/5 object-contain" />
                          ) : (
                            <span className="text-white font-bold text-[8px] text-center px-1">{item.product.name.split(" ")[0]}</span>
                          )}
                        </Link>
                        
                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <Link href={`/items/${item.product.id}`} className="font-semibold text-sm text-slate-800 leading-tight hover:text-indigo-600 transition-colors line-clamp-2">
                              {item.product.name}
                            </Link>
                            <span className="text-[11px] font-bold text-indigo-600 block mt-0.5">
                              ${item.product.price.toFixed(2)}
                            </span>
                          </div>
                          
                          <div className="flex items-center justify-between mt-2">
                            {/* Quantity Selector - Amazon style */}
                            <div className="flex items-center border border-slate-300 rounded-lg overflow-hidden">
                              <button
                                aria-label="Decrease quantity"
                                onClick={() => handleUpdateQuantity(item.id!, item.quantity - 1)}
                                className="px-2 py-1.5 text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer text-xs font-bold"
                              >
                                −
                              </button>
                              <span className="px-3 py-1.5 text-xs font-bold text-slate-800 border-x border-slate-200 min-w-[30px] text-center bg-white">
                                {item.quantity}
                              </span>
                              <button
                                aria-label="Increase quantity"
                                onClick={() => handleUpdateQuantity(item.id!, item.quantity + 1)}
                                className="px-2 py-1.5 text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer text-xs font-bold"
                              >
                                +
                              </button>
                            </div>
                            <span className="text-sm font-bold text-slate-900">
                              ${(item.product.price * item.quantity).toFixed(2)}
                            </span>
                          </div>
                        </div>
                        
                        <button
                          onClick={() => handleRemoveFromCart(item.id!)}
                          className="text-slate-300 hover:text-rose-500 p-1 self-start transition-colors cursor-pointer opacity-0 group-hover/cartitem:opacity-100"
                          aria-label="Remove item"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                {/* Pricing summary - Amazon/Flipkart style */}
                {cart.length > 0 && (
                  <div className="p-4 sm:p-6 bg-slate-50/80 border-t border-slate-100 space-y-3">
                    {/* Coupon Code */}
                    <div className="flex items-center gap-2 bg-white border border-dashed border-indigo-200 rounded-lg p-2.5">
                      <span className="text-indigo-600 text-xs font-bold uppercase tracking-wider">Promo</span>
                      <span className="text-xs text-slate-600">
                        {totalPrice > 300 ? '10% discount applied!' : 'Spend $300+ for 10% off'}
                      </span>
                    </div>

                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between text-slate-600">
                        <span>Subtotal</span>
                        <span className="font-medium text-slate-800">${totalPrice.toFixed(2)}</span>
                      </div>
                      {couponDiscount > 0 && (
                        <div className="flex justify-between text-emerald-600">
                          <span>Discount (10%)</span>
                          <span className="font-semibold">-${couponDiscount.toFixed(2)}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-slate-600">
                        <span>Shipping</span>
                        <span className="font-semibold text-emerald-600">FREE</span>
                      </div>
                    </div>

                    <div className="h-px bg-slate-200" />

                    <div className="flex justify-between items-baseline">
                      <span className="text-base font-bold text-slate-900">Order Total</span>
                      <div className="text-right">
                        <span className="text-xl font-black text-slate-900">${finalPrice.toFixed(2)}</span>
                        {couponDiscount > 0 && (
                          <p className="text-[10px] text-green-600 font-medium">You saved ${couponDiscount.toFixed(2)}</p>
                        )}
                      </div>
                    </div>

                    <RazorpayButton
                      currentUser={currentUser}
                      cart={cart}
                      amount={finalPrice}
                      onSuccess={() => {
                        setCart([]);
                        window.dispatchEvent(new Event("cartUpdated"));
                        router.push("/dashboard");
                      }}
                      onError={(err) => console.error("Payment error:", err)}
                    />

                    <p className="text-[10px] text-slate-400 text-center flex items-center justify-center gap-1.5">
                      <svg className="size-3 text-orange-500" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                      </svg>
                      Secured by <strong>Razorpay</strong> — UPI, Cards, Net Banking & Wallets
                    </p>
                  </div>
                )}
              </SheetContent>
            </Sheet>

            {/* Mobile query toggle */}
            <Button variant="ghost" size="icon" className="md:hidden text-slate-700 rounded-full" aria-label="Menu">
              <Menu className="size-5" />
            </Button>

          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-16">

        {/* Mobile Search input */}
        <div className="md:hidden relative w-full mb-4">
          <span className="absolute left-3 text-slate-400 top-1/2 -translate-y-1/2">
            <Search className="size-4" />
          </span>
          <input
            type="text"
            placeholder="Search premium goods..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-11 pl-9 pr-4 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm shadow-sm"
          />
        </div>

        {/* SECTION 1: HERO CAROUSEL */}
        <section className="relative overflow-visible pb-4">
          <Carousel opts={{ loop: true }} className="w-full">
            <CarouselContent>
              {products.slice(0, 3).map((item) => (
                <CarouselItem key={item.id}>
                  <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900 text-white py-14 px-6 md:px-16 flex flex-col md:flex-row items-center gap-10 min-h-[460px] border border-slate-800 shadow-xl">
                    <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl -z-10" />

                    <div className="flex-1 space-y-5 text-center md:text-left z-10 font-sans">
                      <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight leading-tight">
                        {item.name}
                      </h1>
                      <p className="text-slate-300 text-sm md:text-base max-w-lg mx-auto md:mx-0 leading-relaxed font-light">
                        {item.description}
                      </p>
                      <div className="pt-2 flex flex-col sm:flex-row items-center justify-center md:justify-start gap-4">
                        <Button
                          onClick={() => handleAddToCart(item)}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-2.5 rounded-xl shadow-lg w-full sm:w-auto h-auto cursor-pointer"
                        >
                          Buy Now • ${item.price}
                        </Button>
                        <Button
                          onClick={() => handleToggleFavorite(item)}
                          variant="outline"
                          className="border-slate-700 text-slate-100 hover:bg-slate-800/80 hover:text-white rounded-xl w-full sm:w-auto gap-2"
                        >
                          <Heart className="size-4 text-rose-500 fill-rose-500" />
                          Favorite Item
                        </Button>
                      </div>
                    </div>

                    <div className="flex-1 flex justify-center w-full z-10">
                      <div className="relative group p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-md shadow-2xl w-full max-w-sm flex flex-col items-center text-center">
                        <div className="absolute inset-0 bg-gradient-to-tr from-indigo-550/25 to-purple-550/25 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10" />
                        <div className="size-36 rounded-full overflow-hidden flex items-center justify-center bg-transparent relative">
                          {item.imageUrl ? (
                            <img src={item.imageUrl} alt={item.name} className="h-28 w-28 object-contain drop-shadow-2xl" />
                          ) : (
                            <span className="text-white font-black text-lg">{item.name.split(" ")[0]}</span>
                          )}
                        </div>
                        <div className="mt-6">
                          <div className="flex gap-0.5 justify-center mb-1 text-amber-450">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star key={i} className="size-4 fill-amber-400 text-amber-400" />
                            ))}
                          </div>
                          <h4 className="font-bold text-lg text-white">Genuine Experience</h4>
                          <p className="text-xs text-slate-400 mt-2 max-w-[200px]">
                            Engineered to fit seamlessly in your modern workspace.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>

            <div className="absolute right-12 bottom-6 sm:bottom-12 flex gap-2 z-20">
              <CarouselPrevious className="static translate-y-0 text-white border-white/20 bg-white/10 hover:bg-white/25 rounded-xl hover:text-white size-10" />
              <CarouselNext className="static translate-y-0 text-white border-white/20 bg-white/10 hover:bg-white/25 rounded-xl hover:text-white size-10" />
            </div>
          </Carousel>
        </section>

        {/* PROMO ITEMS SECTION */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border border-slate-100 bg-white/60 shadow-xs">
            <CardContent className="pt-6 flex items-start gap-4">
              <div className="h-10 w-10 shrink-0 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center">
                <Truck className="size-5" />
              </div>
              <div>
                <h4 className="font-bold text-slate-800 text-sm">Free Global Delivery</h4>
                <p className="text-slate-500 text-xs mt-1">Complimentary carbon-neutral shipping on orders over $150.</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-slate-100 bg-white/60 shadow-xs">
            <CardContent className="pt-6 flex items-start gap-4">
              <div className="h-10 w-10 shrink-0 bg-rose-50 border border-rose-100 text-rose-600 rounded-xl flex items-center justify-center">
                <ShieldCheck className="size-5" />
              </div>
              <div>
                <h4 className="font-bold text-slate-800 text-sm">2-Year Full Warranty</h4>
                <p className="text-slate-500 text-xs mt-1">Extended hardware protection covers all components.</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-slate-100 bg-white/60 shadow-xs">
            <CardContent className="pt-6 flex items-start gap-4">
              <div className="h-10 w-10 shrink-0 bg-teal-50 border border-teal-100 text-teal-600 rounded-xl flex items-center justify-center">
                <RotateCcw className="size-5" />
              </div>
              <div>
                <h4 className="font-bold text-slate-800 text-sm">30-Day Easy Returns</h4>
                <p className="text-slate-500 text-xs mt-1">Simple self-service return label generation at no cost.</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-slate-100 bg-white/60 shadow-xs">
            <CardContent className="pt-6 flex items-start gap-4">
              <div className="h-10 w-10 shrink-0 bg-amber-50 border border-amber-100 text-amber-600 rounded-xl flex items-center justify-center">
                <Headphones className="size-5" />
              </div>
              <div>
                <h4 className="font-bold text-slate-800 text-sm">24/7 Expert Support</h4>
                <p className="text-slate-500 text-xs mt-1">Direct channel access to our product setup consultants.</p>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* PRODUCTS GALLERY */}
        <section className="space-y-6">

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1 font-sans">
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
                Curated Premium Essentials
              </h2>
              <p className="text-slate-500 text-sm">
                Carefully crafted products matching User, Item, Cart, Favorite, and Order schemas.
              </p>
            </div>

            {/* Categories filter pills */}
            <div className="flex flex-wrap gap-1.5 border border-slate-205 bg-slate-100/60 p-1.5 rounded-2xl w-fit font-sans">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all duration-200 focus:outline-none cursor-pointer ${activeCategory === cat
                    ? "bg-indigo-650 bg-indigo-600 text-white shadow-xs"
                    : "text-slate-600 hover:text-indigo-600 hover:bg-slate-200/50"
                    }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Loader or grid */}
          {loading ? (
            <div className="py-20 text-center text-slate-400">
              <div className="h-8 w-8 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin mx-auto mb-2" />
              <span className="text-xs">Loading genuine store products...</span>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="py-20 text-center border border-dashed border-slate-200 rounded-3xl bg-white space-y-3">
              <p className="font-semibold text-slate-700">No items match your search.</p>
              <Button onClick={() => { setActiveCategory("All"); setSearchQuery(""); }} variant="outline" className="rounded-xl mt-2">
                Reset Selection
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 font-sans">
              {filteredProducts.map((product) => {
                const isInCart = cart.some((i) => i.product.id === product.id);
                const isFavorite = favorites.some((f) => f.id === product.id);
                const isShowingEffect = addedItemEffect === product.id;
                const inStock = product.stock > 0;

                return (
                  <Card key={product.id} className="relative group bg-white border border-slate-100 hover:shadow-lg transition-all duration-300 rounded-3xl flex flex-col justify-between overflow-hidden">

                    {/* Amazon/Flipkart Style Image Header - clickable to detail */}
                    <Link href={`/items/${product.id}`} className="relative h-60 w-full bg-gradient-to-br overflow-hidden flex items-center justify-center cursor-pointer" style={{ backgroundImage: product.gradient ? undefined : undefined }}>
                      <div className={`absolute inset-0 ${product.gradient || 'bg-gradient-to-br from-indigo-500 to-purple-600'}`} />
                      <div className="absolute inset-0 bg-black/10 pointer-events-none" />

                      {/* Category Badge - Amazon style */}
                      <span className="absolute top-4 left-4 text-[10px] font-bold tracking-wider uppercase text-white bg-black/30 backdrop-blur-sm px-3 py-1 rounded-full border border-white/10">
                        {product.category}
                      </span>

                      {/* Special Badge - Flipkart style */}
                      {product.badge && (
                        <span className="absolute top-4 right-4 text-[9px] font-bold uppercase text-white bg-orange-500 px-2 py-1 rounded-full shadow-lg">
                          {product.badge}
                        </span>
                      )}

                      {/* Product Image */}
                      <div className="h-44 w-44 flex items-center justify-center xl:p-2 z-10 transform group-hover:scale-110 transition-transform duration-500 relative">
                        {product.imageUrl ? (
                          <img src={product.imageUrl} alt={product.name} className="h-full w-full object-contain drop-shadow-2xl" />
                        ) : (
                          <div className="size-24 rounded-full bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 flex items-center justify-center shadow-lg">
                            <span className="text-white font-extrabold text-sm opacity-85">
                              {product.name.split(" ")[0]}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Quick view overlay - Amazon style */}
                      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-3">
                        <span className="text-white text-[10px] font-semibold bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full">
                          Quick View
                        </span>
                      </div>
                    </Link>

                    <Link href={`/items/${product.id}`} className="flex-1">
                      <CardHeader className="p-5 pb-0">
                        <h3 className="font-bold text-slate-800 text-base leading-snug group-hover:text-indigo-600 transition-colors truncate line-clamp-2">
                          {product.name}
                        </h3>
                        <CardDescription className="text-xs text-slate-500 mt-1.5 h-10 line-clamp-2">
                          {product.description}
                        </CardDescription>
                      </CardHeader>

                      {/* Pricing and Star ratings - Amazon style */}
                      <div className="px-5 pt-3">
                        <div className="flex items-center gap-1 mb-2 text-xs font-semibold text-slate-500">
                          <div className="flex text-amber-500">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`size-3.5 ${i < Math.floor(product.rating)
                                  ? "fill-amber-500 text-amber-500"
                                  : "text-slate-200"
                                  }`}
                              />
                            ))}
                          </div>
                          <span className="pl-1 text-slate-700 font-bold">{product.rating.toFixed(1)}</span>
                          <span className="text-slate-400">|</span>
                          <span className="text-indigo-600 font-medium text-[10px]">
                            {product.reviewsCount || 0}
                          </span>
                        </div>

                        <div className="flex items-baseline gap-2.5 mt-1.5">
                          <span className="text-lg font-black text-slate-900">${product.price.toFixed(2)}</span>
                          {product.price > 200 && (
                            <span className="text-[10px] font-semibold text-green-600 bg-green-50 px-1.5 py-0.5 rounded">
                              15% off
                            </span>
                          )}
                        </div>

                        {/* Stock indicator - Amazon style */}
                        {inStock ? (
                          <p className="text-[11px] text-green-700 font-semibold mt-1">In Stock</p>
                        ) : (
                          <p className="text-[11px] text-red-600 font-semibold mt-1">Out of Stock</p>
                        )}
                      </div>
                    </Link>

                    <CardFooter className="p-5 pt-4 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between gap-3 mt-4">
                      {/* Favorites heart button */}
                      <button
                        onClick={(e) => { e.preventDefault(); handleToggleFavorite(product); }}
                        aria-label="Add to wishlist"
                        className={`h-9 w-9 border ${isFavorite ? "border-rose-100 bg-rose-50 text-rose-500" : "border-slate-200 bg-white text-slate-400 hover:text-rose-500"} hover:scale-105 rounded-xl flex items-center justify-center transition-all cursor-pointer shrink-0`}
                      >
                        <Heart className={`size-4 ${isFavorite ? "fill-rose-500 text-rose-500" : ""}`} />
                      </button>

                      {/* Add to checkout cart - Amazon style */}
                      <Button
                        onClick={(e) => { e.preventDefault(); handleAddToCart(product); }}
                        disabled={!inStock || isShowingEffect}
                        className={`flex-1 h-9 font-bold text-xs rounded-xl cursor-pointer shadow-xs transition-all ${isShowingEffect
                          ? "bg-green-600 text-white hover:bg-green-700"
                          : "bg-orange-500 hover:bg-orange-600 text-white"
                          }`}
                      >
                        {isShowingEffect ? (
                          <>
                            <Check className="size-3.5 mr-1.5" />
                            Added!
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="size-3.5 mr-1.5" />
                            {inStock ? "Add to Cart" : "Out of Stock"}
                          </>
                        )}
                      </Button>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          )}
        </section>

        {/* SECTION 4: NEWSLETTER SIGNUP */}
        <section className="bg-slate-950 text-white rounded-3xl p-8 md:p-12 relative overflow-hidden border border-slate-800 shadow-xl font-sans">
          <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl -z-10" />
          <div className="max-w-2xl space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/10">
              Exclusive Member Club
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Stay ahead of the selection.</h2>
            <p className="text-slate-400 text-sm leading-relaxed max-w-md">
              Sign up for notifications regarding curated drops, and member-only coupons.
            </p>

            {isNewsletterSubscribed ? (
              <div className="bg-slate-900 border border-emerald-500/30 rounded-xl p-4 flex items-center gap-3 text-emerald-400 text-sm max-w-md">
                <Check className="size-4 shrink-0" />
                <span>Thank you! You are now subscribed to the VIP circle.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribeNewsletter} className="flex flex-col sm:flex-row gap-2 max-w-md pt-2">
                <input
                  type="email"
                  placeholder="Enter email address"
                  className="bg-slate-900/60 border border-slate-800 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 flex-1"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  required
                />
                <Button type="submit" className="bg-indigo-650 bg-indigo-600 hover:bg-indigo-700 text-white px-5 rounded-xl font-bold py-2.5 text-sm cursor-pointer whitespace-nowrap">
                  Subscribe
                </Button>
              </form>
            )}
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="bg-white border-t border-slate-100 py-12 px-4 text-center text-slate-500 text-xs font-sans mt-auto">
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="flex justify-center items-center gap-2">
            <div className="h-6 w-6 rounded-lg bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-sm">
              <Sparkles className="size-3.5" />
            </div>
            <span className="font-extrabold text-[10px] tracking-widest text-slate-800 uppercase">LUMINA ESSENTIALS</span>
          </div>
          <p>© 2026 Lumina Essentials, Inc. All rights reserved. Relational Schemas aligned under Drizzle PostgreSQL.</p>
        </div>
      </footer>

    </div>
  );
}