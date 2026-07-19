"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ShoppingBag,
  Heart,
  Star,
  ChevronLeft,
  ChevronRight,
  Truck,
  ShieldCheck,
  RotateCcw,
  Check,
  Share2,
  MapPin,
  Sparkles,
  MinusIcon,
  PlusIcon,
  ShoppingCart,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl: string;
  rating: number;
  stock: number;
  gradient: string;
  badge?: string | null;
  reviewsCount?: number;
}

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const itemId = params.itemId as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);
  const [addingToCart, setAddingToCart] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);

  const productImages = product
    ? [product.imageUrl, product.imageUrl, product.imageUrl, product.imageUrl]
    : [];

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) {
      setCurrentUser(JSON.parse(stored));
    }
  }, []);

  useEffect(() => {
    if (!itemId) return;
    fetch("/api/items")
      .then((res) => (res.ok ? res.json() : []))
      .then((products: Product[]) => {
        const found = products.find((p) => p.id === itemId);
        if (found) {
          setProduct(found);
        } else {
          toast.error("Product not found");
          router.push("/");
        }
        setLoading(false);
      })
      .catch(() => {
        toast.error("Failed to load product");
        setLoading(false);
      });
  }, [itemId, router]);

  useEffect(() => {
    if (currentUser && product) {
      fetch(`/api/favorites?userId=${currentUser.id}`)
        .then((r) => (r.ok ? r.json() : []))
        .then((favs: Product[]) => {
          setIsFavorite(favs.some((f) => f.id === product.id));
        })
        .catch(() => {});
    }
  }, [currentUser, product]);

  const handleAddToCart = async () => {
    if (!currentUser) {
      toast.warning("Please log in to add items to your cart.");
      router.push("/auth/login");
      return;
    }
    if (!product) return;
    setAddingToCart(true);
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUser.id, itemId: product.id, quantity }),
      });
      if (res.ok) {
        setAddedToCart(true);
        toast.success(`${product.name} added to cart!`);
        setTimeout(() => setAddedToCart(false), 2000);
      } else {
        toast.error("Failed to add to cart.");
      }
    } catch {
      toast.error("Network error.");
    } finally {
      setAddingToCart(false);
    }
  };

  const handleBuyNow = async () => {
    if (!currentUser) {
      toast.warning("Please log in to purchase.");
      router.push("/auth/login");
      return;
    }
    if (!product) return;
    setAddingToCart(true);
    try {
      await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUser.id, itemId: product.id, quantity }),
      });
      toast.success("Item added! Proceed to checkout.");
      window.dispatchEvent(new Event("cartUpdated"));
      router.push("/");
    } catch {
      toast.error("Network error.");
    } finally {
      setAddingToCart(false);
    }
  };

  const handleToggleFavorite = async () => {
    if (!currentUser) {
      toast.warning("Please log in.");
      router.push("/auth/login");
      return;
    }
    if (!product) return;
    try {
      const res = await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUser.id, itemId: product.id }),
      });
      if (res.ok) {
        const result = await res.json();
        setIsFavorite(result.isFavorite);
        toast.success(result.isFavorite ? `Added ${product.name} to favorites!` : `Removed ${product.name} from favorites.`);
      }
    } catch {
      toast.error("Error managing favorites.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin" />
          <span className="text-sm text-slate-500 font-medium">Loading product...</span>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <h2 className="text-xl font-bold text-slate-800">Product not found</h2>
          <Link href="/">
            <Button className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl">Back to Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  const inStock = product.stock > 0;
  const discountPercent = product.price > 200 ? 15 : product.price > 100 ? 10 : 0;
  const originalPrice = discountPercent > 0 ? (product.price / (1 - discountPercent / 100)).toFixed(2) : null;

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900 font-sans">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-1.5 text-slate-600 hover:text-indigo-600">
              <ChevronLeft className="size-5" />
              <span className="text-sm font-semibold hidden sm:inline">Back</span>
            </Link>
            <Link href="/" className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center">
                <Sparkles className="size-4 text-white" />
              </div>
              <span className="font-bold text-sm bg-gradient-to-r from-indigo-700 to-purple-700 bg-clip-text text-transparent">LUMINA</span>
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/">
              <Button variant="ghost" size="sm" className="text-xs rounded-lg font-semibold">
                <ShoppingCart className="size-4 mr-1.5" /> Shop
              </Button>
            </Link>
            {currentUser ? (
              <Link href="/dashboard">
                <Button variant="outline" size="sm" className="text-xs rounded-lg border-slate-200">My Account</Button>
              </Link>
            ) : (
              <Link href="/auth/login">
                <Button size="sm" className="text-xs rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white">Login</Button>
              </Link>
            )}
          </div>
        </div>
      </header>

      <div className="bg-white border-b border-slate-100 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center gap-1.5">
          <Link href="/" className="hover:text-indigo-600 font-medium">Home</Link>
          <ChevronRight className="size-3 text-slate-300" />
          <span className="text-slate-400">{product.category}</span>
          <ChevronRight className="size-3 text-slate-300" />
          <span className="text-slate-700 font-semibold truncate max-w-[200px]">{product.name}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 sticky top-28">
              <div className={"relative aspect-square rounded-xl bg-gradient-to-br " + product.gradient + " overflow-hidden flex items-center justify-center mb-4 group"}>
                <div className="absolute inset-0 bg-black/10 pointer-events-none" />
                {product.imageUrl ? (
                  <img src={product.imageUrl} alt={product.name} className="h-3/4 w-3/4 object-contain drop-shadow-2xl group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <span className="text-white font-black text-4xl">{product.name.split(" ")[0]}</span>
                )}
                {product.badge && (
                  <span className="absolute top-4 left-4 bg-white/90 text-slate-800 text-[10px] font-bold px-3 py-1 rounded-full shadow-sm border border-slate-100">{product.badge}</span>
                )}
                <button onClick={() => { navigator.clipboard.writeText(window.location.href); toast.success("Link copied!"); }}
                  className="absolute top-4 right-4 bg-white/90 hover:bg-white text-slate-600 hover:text-indigo-600 h-8 w-8 rounded-full flex items-center justify-center shadow-sm">
                  <Share2 className="size-4" />
                </button>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {productImages.slice(0, 4).map((img, idx) => (
                  <button key={idx} onClick={() => setSelectedImage(idx)}
                    className={"aspect-square rounded-lg border-2 flex items-center justify-center bg-slate-50 transition-all " + (selectedImage === idx ? "border-indigo-500 ring-1 ring-indigo-500/20" : "border-slate-200 hover:border-slate-300")}>
                    <div className={"h-full w-full flex items-center justify-center bg-gradient-to-br " + product.gradient}>
                      {img ? <img src={img} alt="" className="h-3/4 w-3/4 object-contain" /> : <span className="text-white font-bold text-[8px]">View {idx + 1}</span>}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[11px] font-bold text-indigo-600 uppercase tracking-wider bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-100">{product.category}</span>
                {product.badge && (
                  <span className="text-[11px] font-bold text-orange-600 uppercase tracking-wider bg-orange-50 px-2.5 py-0.5 rounded-full border border-orange-100">{product.badge}</span>
                )}
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-tight">{product.name}</h1>
              <div className="flex items-center gap-3 mt-3">
                <div className="flex items-center gap-1">
                  <div className="flex text-amber-500">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={"size-4 " + (i < Math.floor(product.rating) ? "fill-amber-500 text-amber-500" : "text-slate-200 fill-slate-200")} />
                    ))}
                  </div>
                  <span className="text-sm font-bold text-slate-700 ml-1">{product.rating.toFixed(1)}</span>
                </div>
                <span className="text-xs text-slate-400">|</span>
                <span className="text-xs text-indigo-600 font-semibold">{product.reviewsCount?.toLocaleString() || 0} ratings</span>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
              <div className="flex items-baseline gap-2">
                {originalPrice && <span className="text-lg text-slate-400 line-through">${originalPrice}</span>}
                {discountPercent > 0 && <span className="text-sm font-bold text-green-600">{discountPercent}% off</span>}
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-xs text-slate-500 font-medium">$</span>
                <span className="text-3xl font-black text-slate-900">{product.price.toFixed(2)}</span>
              </div>
              <p className="text-xs text-green-700 font-semibold flex items-center gap-1">
                <Truck className="size-3.5" /> Inclusive of all taxes - Free Shipping
              </p>
            </div>

            <div className="bg-green-50 border border-green-100 rounded-xl p-4 space-y-2">
              <h3 className="text-xs font-bold text-green-800 uppercase">Available Offers</h3>
              <div className="space-y-1">
                <p className="text-xs text-slate-700"><span className="text-green-600 font-bold">- </span><strong>10% off</strong> on orders above $300. Auto-applied.</p>
                <p className="text-xs text-slate-700"><span className="text-green-600 font-bold">- </span><strong>Free Shipping</strong> on all orders above $150.</p>
                <p className="text-xs text-slate-700"><span className="text-green-600 font-bold">- </span><strong>2-Year Extended Warranty</strong> on all electronics.</p>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
              <div className="flex items-center gap-2.5">
                <MapPin className="size-4 text-slate-400 shrink-0" />
                <div>
                  <p className="text-xs text-slate-500">Deliver to</p>
                  <p className="text-sm font-semibold text-slate-700">John Doe - 123 Main St</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Truck className="size-4 text-slate-400 shrink-0" />
                <div>
                  <p className="text-xs text-green-700 font-semibold">FREE Delivery</p>
                  <p className="text-xs text-slate-500">Order in the next <strong className="text-slate-700">2 hours 15 mins</strong></p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <RotateCcw className="size-4 text-slate-400 shrink-0" />
                <p className="text-xs text-slate-500 font-medium">30-Day Easy Returns & Exchange</p>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <h3 className="text-sm font-bold text-slate-800 mb-2">About this item</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{product.description}</p>
              <ul className="mt-3 space-y-1 text-sm text-slate-600">
                <li className="flex items-start gap-2"><Check className="size-3.5 text-green-600 mt-0.5 shrink-0" /> Premium quality materials</li>
                <li className="flex items-start gap-2"><Check className="size-3.5 text-green-600 mt-0.5 shrink-0" /> Ergonomically designed</li>
                <li className="flex items-start gap-2"><Check className="size-3.5 text-green-600 mt-0.5 shrink-0" /> 1-year manufacturer warranty</li>
                <li className="flex items-start gap-2"><Check className="size-3.5 text-green-600 mt-0.5 shrink-0" /> Compatible with all platforms</li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-3">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm sticky top-28 space-y-5">
              <div>
                <span className="text-xs text-slate-500 font-medium">Price:</span>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-2xl font-black text-slate-900">${(product.price * quantity).toFixed(2)}</span>
                  {quantity > 1 && <span className="text-xs text-slate-400">({quantity} items)</span>}
                </div>
                {discountPercent > 0 && (
                  <p className="text-xs text-green-600 font-semibold mt-1">You save ${((parseFloat(originalPrice || "0") - product.price) * quantity).toFixed(2)}</p>
                )}
              </div>
              <div>
                {inStock ? (
                  <p className="text-sm font-bold text-green-700 flex items-center gap-1.5"><Check className="size-4" /> In Stock</p>
                ) : (
                  <p className="text-sm font-bold text-red-600">Currently Out of Stock</p>
                )}
                {inStock && product.stock < 20 && (
                  <p className="text-xs text-orange-600 font-medium mt-1">Only {product.stock} left in stock - order soon.</p>
                )}
              </div>
              {inStock && (
                <div>
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide block mb-2">Quantity</label>
                  <div className="flex items-center border border-slate-300 rounded-lg w-fit overflow-hidden">
                    <button onClick={() => setQuantity(Math.max(1, quantity - 1))} disabled={quantity <= 1}
                      className="p-2.5 hover:bg-slate-50 disabled:opacity-40 cursor-pointer">
                      <MinusIcon className="size-4 text-slate-700" />
                    </button>
                    <span className="px-5 py-2 text-sm font-bold text-slate-800 border-x border-slate-200 min-w-[50px] text-center">{quantity}</span>
                    <button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} disabled={quantity >= product.stock}
                      className="p-2.5 hover:bg-slate-50 disabled:opacity-40 cursor-pointer">
                      <PlusIcon className="size-4 text-slate-700" />
                    </button>
                  </div>
                </div>
              )}
              <div className="space-y-3 pt-2">
                <Button onClick={handleAddToCart} disabled={!inStock || addingToCart}
                  className={"w-full h-11 rounded-xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer transition-all " + (addedToCart ? "bg-green-600 hover:bg-green-700 text-white" : "bg-orange-500 hover:bg-orange-600 text-white shadow-md shadow-orange-200")}>
                  {addedToCart ? <><Check className="size-4" /> Added to Cart</> : <><ShoppingBag className="size-4" /> Add to Cart</>}
                </Button>
                <Button onClick={handleBuyNow} disabled={!inStock}
                  className="w-full h-11 rounded-xl font-bold text-sm flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-200 cursor-pointer">
                  <Zap className="size-4" /> Buy Now
                </Button>
                <Button onClick={handleToggleFavorite} variant="outline"
                  className={"w-full h-10 rounded-xl text-xs font-bold border-slate-200 cursor-pointer " + (isFavorite ? "text-rose-600 border-rose-200 bg-rose-50" : "text-slate-600 hover:text-rose-600")}>
                  <Heart className={"size-4 mr-2 " + (isFavorite ? "fill-rose-500 text-rose-500" : "")} />
                  {isFavorite ? "Added to Wishlist" : "Add to Wishlist"}
                </Button>
              </div>
              <div className="border-t border-slate-100 pt-4 space-y-2">
                <div className="flex items-center gap-2 text-xs text-slate-600"><ShieldCheck className="size-4 text-emerald-600 shrink-0" /> Secure Transaction</div>
                <div className="flex items-center gap-2 text-xs text-slate-600"><RotateCcw className="size-4 text-emerald-600 shrink-0" /> Easy 30-day returns</div>
                <div className="flex items-center gap-2 text-xs text-slate-600"><Truck className="size-4 text-emerald-600 shrink-0" /> Free delivery on $150+</div>
              </div>
            </div>
          </div>
        </div>

        <section className="mt-12 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-extrabold text-slate-900">Customer Reviews</h2>
            <div className="flex items-center gap-2">
              <div className="flex text-amber-500">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className={"size-4 " + (i < Math.floor(product.rating) ? "fill-amber-500 text-amber-500" : "text-slate-200 fill-slate-200")} />
                ))}
              </div>
              <span className="text-sm font-bold text-slate-700">{product.rating.toFixed(1)}</span>
              <span className="text-xs text-slate-400">({product.reviewsCount?.toLocaleString() || 0})</span>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            {[5, 4, 3, 2, 1].map((star) => {
              const pct = star === 5 ? 70 : star === 4 ? 20 : star === 3 ? 7 : star === 2 ? 2 : 1;
              return (
                <div key={star} className="flex items-center gap-2 text-xs">
                  <span className="text-slate-600 w-8">{star} Star</span>
                  <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-amber-500 rounded-full" style={{ width: pct + "%" }} />
                  </div>
                  <span className="text-slate-400 w-8 text-right">{pct}%</span>
                </div>
              );
            })}
          </div>
          <div className="space-y-4">
            {[
              { name: "Alex M.", rating: 5, date: "2 months ago", text: "Absolutely incredible quality! Exceeded my expectations. Highly recommend.", verified: true },
              { name: "Sarah K.", rating: 4, date: "1 month ago", text: "Great product overall. The design is sleek and modern.", verified: true },
              { name: "Mike R.", rating: 5, date: "2 weeks ago", text: "Best purchase I've made this year. Attention to detail is remarkable.", verified: true },
            ].map((review, i) => (
              <div key={i} className="border-b border-slate-100 pb-4 last:border-0">
                <div className="flex items-center gap-2 mb-1">
                  <div className="h-8 w-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold">{review.name.charAt(0)}</div>
                  <div>
                    <div className="flex items-center gap-1">
                      <span className="text-sm font-bold text-slate-800">{review.name}</span>
                      {review.verified && <span className="text-[10px] text-green-700 bg-green-50 px-1.5 py-0.5 rounded font-semibold border border-green-100">Verified</span>}
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="flex text-amber-500">
                        {Array.from({ length: 5 }).map((_, si) => (
                          <Star key={si} className={"size-3 " + (si < review.rating ? "fill-amber-500" : "text-slate-200")} />
                        ))}
                      </div>
                      <span className="text-[10px] text-slate-400">{review.date}</span>
                    </div>
                  </div>
                </div>
                <p className="text-sm text-slate-600 ml-10">{review.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-8 mb-12">
          <h2 className="text-lg font-extrabold text-slate-900 mb-4">Similar Products You Might Like</h2>
          <Link href="/">
            <Button variant="outline" className="rounded-xl border-slate-200">View All Products</Button>
          </Link>
        </section>
      </div>

      <footer className="bg-white border-t border-slate-100 py-8 px-4 text-center text-xs text-slate-500">
        <div className="flex justify-center items-center gap-2 mb-2">
          <Sparkles className="size-4 text-indigo-600" />
          <span className="font-bold text-sm text-slate-800">LUMINA ESSENTIALS</span>
        </div>
        <p>(c) 2026 Lumina Essentials. All rights reserved.</p>
      </footer>
    </div>
  );
}
