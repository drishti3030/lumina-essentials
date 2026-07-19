"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  Package,
  Search,
  Plus,
  Edit3,
  Trash2,
  Sparkles,
  ShoppingBag,
  DollarSign,
  Layers,
  Star,
  Grid3X3,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Image as ImageIcon,
  Menu,
  X,
  TrendingUp,
  Box,
  Tag,
  Clock,
  Filter,
  MoreVertical,
  Eye,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardContent,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import AdditemDialogbox from "@/components/Admin/AdditemDialogbox";

interface AdminItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl: string;
  rating: number;
  stock: number;
}

const CATEGORIES = ["All", "Audio", "Wearables", "Accessories", "Office", "Home"];

const badgeColorMap: Record<string, string> = {
  "Best Seller": "bg-amber-100 text-amber-700 border-amber-200",
  "New Release": "bg-blue-100 text-blue-700 border-blue-200",
  "Trending": "bg-rose-100 text-rose-700 border-rose-200",
  "Top Rated": "bg-emerald-100 text-emerald-700 border-emerald-200",
  "Sale": "bg-red-100 text-red-700 border-red-200",
  "New": "bg-indigo-100 text-indigo-700 border-indigo-200",
  "Save $100": "bg-orange-100 text-orange-700 border-orange-200",
};

const categoryGradients: Record<string, string> = {
  Audio: "from-violet-500 to-indigo-600",
  Wearables: "from-rose-500 to-orange-500",
  Accessories: "from-amber-600 to-amber-900",
  Office: "from-teal-500 to-emerald-600",
  Home: "from-pink-500 to-rose-600",
};

export default function AdminPannelPage() {
  const [items, setItems] = useState<AdminItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [selectedItem, setSelectedItem] = useState<AdminItem | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteItemId, setDeleteItemId] = useState<string | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [editForm, setEditForm] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    imageUrl: "",
    stock: "",
  });
  const [editErrors, setEditErrors] = useState<Record<string, string>>({});
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Fetch items
  const fetchItems = async () => {
    try {
      const res = await fetch("/api/items");
      if (res.ok) {
        const data = await res.json();
        setItems(data);
      } else {
        toast.error("Failed to load items");
      }
    } catch {
      toast.error("Network error loading items");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  // Filtered & searched items
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesCategory =
        categoryFilter === "All" || item.category === categoryFilter;
      const matchesSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [items, categoryFilter, searchQuery]);

  // Stats
  const stats = useMemo(() => {
    const totalItems = items.length;
    const totalStock = items.reduce((sum, item) => sum + (item.stock || 0), 0);
    const totalValue = items.reduce(
      (sum, item) => sum + item.price * (item.stock || 0),
      0
    );
    const categories = new Set(items.map((i) => i.category)).size;
    const avgRating =
      items.length > 0
        ? items.reduce((sum, i) => sum + (i.rating || 0), 0) / items.length
        : 0;
    return { totalItems, totalStock, totalValue, categories, avgRating };
  }, [items]);

  // Open edit dialog
  const openEditDialog = (item: AdminItem) => {
    setSelectedItem(item);
    setEditForm({
      name: item.name,
      description: item.description || "",
      price: item.price.toString(),
      category: item.category,
      imageUrl: item.imageUrl || "",
      stock: item.stock?.toString() || "0"
    });
    setEditErrors({});
    setEditDialogOpen(true);
  };

  // Handle edit form changes
  const handleEditChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
    if (editErrors[name]) {
      setEditErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleEditCategoryChange = (value: string | null) => {
    if (value === null) return;
    setEditForm((prev) => ({ ...prev, category: value }));
  };

  // Validate edit form
  const validateEditForm = () => {
    const errors: Record<string, string> = {};
    if (!editForm.name.trim()) errors.name = "Name is required";
    if (!editForm.price || isNaN(Number(editForm.price)) || Number(editForm.price) <= 0)
      errors.price = "Valid price required";
    if (!editForm.category) errors.category = "Category required";
    if (!editForm.stock || isNaN(Number(editForm.stock)) || Number(editForm.stock) < 0)
      errors.stock = "Valid stock required";
    return errors;
  };

  // Submit edit
  const handleEditSubmit = async () => {
    const errors = validateEditForm();
    setEditErrors(errors);
    if (Object.keys(errors).length > 0 || !selectedItem) return;

    setEditSubmitting(true);
    try {
      const res = await fetch("/api/items", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selectedItem.id,
          name: editForm.name.trim(),
          description: editForm.description.trim(),
          price: Number(editForm.price),
          category: editForm.category,
          imageUrl: editForm.imageUrl.trim(),
          stock: Number(editForm.stock),
        }),
      });

      if (res.ok) {
        toast.success(
          <div className="flex items-center gap-2">
            <CheckCircle2 className="size-4 text-emerald-500" />
            <span>
              <strong>{editForm.name}</strong> updated successfully!
            </span>
          </div>
        );
        setEditDialogOpen(false);
        fetchItems();
      } else {
        const errData = await res.json().catch(() => null);
        toast.error(errData?.error || "Failed to update item");
      }
    } catch {
      toast.error("Network error updating item");
    } finally {
      setEditSubmitting(false);
    }
  };

  // Open delete confirmation
  const openDeleteDialog = (itemId: string) => {
    setDeleteItemId(itemId);
    setDeleteDialogOpen(true);
  };

  // Confirm delete
  const handleDeleteConfirm = async () => {
    if (!deleteItemId) return;
    setDeleteLoading(true);
    try {
      const res = await fetch(`/api/items?id=${deleteItemId}`, {
        method: "DELETE",
      });

      if (res.ok) {
        toast.success("Item deleted successfully");
        setItems((prev) => prev.filter((i) => i.id !== deleteItemId));
        setDeleteDialogOpen(false);
        setDeleteItemId(null);
      } else {
        const errData = await res.json().catch(() => null);
        toast.error(errData?.error || "Failed to delete item");
      }
    } catch {
      toast.error("Network error deleting item");
    } finally {
      setDeleteLoading(false);
    }
  };

  // Get item stock status
  const getStockStatus = (stock: number) => {
    if (stock === 0) return { label: "Out of Stock", color: "bg-red-100 text-red-700" };
    if (stock < 20) return { label: "Low Stock", color: "bg-amber-100 text-amber-700" };
    return { label: "In Stock", color: "bg-emerald-100 text-emerald-700" };
  };

  // Format price
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(price);
  };

  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-900 font-sans">
      {/* Header */}
      <header className="bg-slate-900 text-white sticky top-0 z-40 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link
                href="/"
                className="h-9 w-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
              >
                <ArrowLeft className="size-4.5" />
              </Link>
              <div>
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-md">
                    <Sparkles className="size-4 text-white" />
                  </div>
                  <h1 className="text-xl font-extrabold tracking-tight">
                    Admin Panel
                  </h1>
                  <Badge variant="outline" className="border-indigo-500/30 text-indigo-300 text-[10px] font-bold ml-1">
                    Management
                  </Badge>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5 font-medium tracking-wide">
                  Inventory & Catalog Administration
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/dashboard">
                <Button
                  variant="ghost"
                  className="text-slate-300 hover:text-white hover:bg-white/10 rounded-xl text-xs font-bold hidden sm:flex"
                >
                  Dashboard
                </Button>
              </Link>
              <AdditemDialogbox onItemAdded={fetchItems} />
            </div>
          </div>
        </div>
      </header>

      {/* Stats Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-4 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          <Card className="bg-white border-slate-200/70 shadow-sm rounded-2xl overflow-hidden">
            <CardContent className="p-4 sm:p-5 flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-indigo-100 flex items-center justify-center shrink-0">
                <Package className="size-5 text-indigo-600" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total Items</p>
                <p className="text-xl font-black text-slate-900">{stats.totalItems}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white border-slate-200/70 shadow-sm rounded-2xl overflow-hidden">
            <CardContent className="p-4 sm:p-5 flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-emerald-100 flex items-center justify-center shrink-0">
                <Layers className="size-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total Stock</p>
                <p className="text-xl font-black text-slate-900">{stats.totalStock.toLocaleString()}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white border-slate-200/70 shadow-sm rounded-2xl overflow-hidden">
            <CardContent className="p-4 sm:p-5 flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
                <DollarSign className="size-5 text-amber-600" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Inventory Value</p>
                <p className="text-xl font-black text-slate-900">{formatPrice(stats.totalValue)}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white border-slate-200/70 shadow-sm rounded-2xl overflow-hidden">
            <CardContent className="p-4 sm:p-5 flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-rose-100 flex items-center justify-center shrink-0">
                <Star className="size-5 text-rose-600" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Avg Rating</p>
                <p className="text-xl font-black text-slate-900">{stats.avgRating.toFixed(1)}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 pb-12">
        {/* Search & Filter Bar */}
        <div className="bg-white border border-slate-200/70 rounded-2xl shadow-sm p-4 sm:p-5 mb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <div className="relative flex-1 w-full">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                <Search className="size-4" />
              </span>
              <Input
                type="text"
                placeholder="Search items by name, category, or description..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-10 pl-10 pr-4 rounded-xl border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-400 focus:ring-indigo-500/20 text-sm transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs bg-slate-200 hover:bg-slate-300 text-slate-500 px-1.5 py-0.5 rounded transition-colors cursor-pointer"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>

            {/* Desktop Filter Chips */}
            <div className="hidden sm:flex items-center gap-1.5 flex-wrap">
              <Filter className="size-4 text-slate-400 mr-1" />
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${categoryFilter === cat
                      ? "bg-indigo-600 text-white shadow-sm shadow-indigo-200"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Mobile Filter Button */}
            <button
              onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
              className="sm:hidden flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-100 text-xs font-bold text-slate-600 cursor-pointer"
            >
              <Filter className="size-4" />
              {categoryFilter === "All" ? "All Categories" : categoryFilter}
            </button>
          </div>

          {/* Mobile Filter Panel */}
          {mobileFilterOpen && (
            <div className="sm:hidden flex flex-wrap gap-1.5 mt-3 pt-3 border-t border-slate-100">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setCategoryFilter(cat);
                    setMobileFilterOpen(false);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${categoryFilter === cat
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Items Table */}
        <Card className="bg-white border-slate-200/70 shadow-sm rounded-2xl overflow-hidden">
          <CardHeader className="px-4 sm:px-6 py-4 sm:py-5 border-b border-slate-100 bg-slate-50/50 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base font-bold text-slate-800 flex items-center gap-2">
                <Box className="size-4 text-indigo-600" />
                Inventory Catalog
                <span className="text-xs font-bold text-slate-400 bg-slate-200 px-2 py-0.5 rounded-full ml-1">
                  {filteredItems.length}
                </span>
              </CardTitle>
              <CardDescription className="text-[11px] text-slate-500 mt-0.5">
                {categoryFilter === "All"
                  ? "All categories"
                  : `Category: ${categoryFilter}`}
                {searchQuery && ` • Search: "${searchQuery}"`}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <AdditemDialogbox onItemAdded={fetchItems}>
                <Button className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold h-9 px-4 cursor-pointer">
                  <Plus className="size-3.5 mr-1" />
                  <span className="hidden sm:inline">Add Item</span>
                </Button>
              </AdditemDialogbox>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            {loading ? (
              // Loading Skeleton
              <div className="p-6 space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="flex items-center gap-4 p-3">
                    <Skeleton className="h-12 w-12 rounded-lg" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-48" />
                      <Skeleton className="h-3 w-32" />
                    </div>
                    <Skeleton className="h-4 w-16" />
                    <Skeleton className="h-4 w-12" />
                    <Skeleton className="h-8 w-20" />
                  </div>
                ))}
              </div>
            ) : filteredItems.length === 0 ? (
              // Empty State
              <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
                <div className="h-20 w-20 rounded-full bg-slate-100 flex items-center justify-center mb-4">
                  <Package className="size-10 text-slate-300" />
                </div>
                <h3 className="text-lg font-bold text-slate-700">
                  {searchQuery || categoryFilter !== "All"
                    ? "No items match your filters"
                    : "Your catalog is empty"}
                </h3>
                <p className="text-sm text-slate-500 mt-1 max-w-sm">
                  {searchQuery || categoryFilter !== "All"
                    ? "Try adjusting your search or filter to find what you're looking for."
                    : "Start building your inventory by adding your first product."}
                </p>
                {(searchQuery || categoryFilter !== "All") && (
                  <Button
                    onClick={() => {
                      setSearchQuery("");
                      setCategoryFilter("All");
                    }}
                    variant="outline"
                    className="mt-4 rounded-xl text-sm font-bold"
                  >
                    Clear Filters
                  </Button>
                )}
                {!searchQuery && categoryFilter === "All" && (
                  <div className="mt-4">
                    <AdditemDialogbox onItemAdded={fetchItems} />
                  </div>
                )}
              </div>
            ) : (
              // Desktop Table
              <div className="hidden sm:block overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/80">
                      <th className="text-left px-5 py-3.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Product
                      </th>
                      <th className="text-left px-5 py-3.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Category
                      </th>
                      <th className="text-right px-5 py-3.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Price
                      </th>
                      <th className="text-center px-5 py-3.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Stock
                      </th>
                      <th className="text-center px-5 py-3.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Rating
                      </th>
                      <th className="text-right px-5 py-3.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {filteredItems.map((item) => {
                      const stockStatus = getStockStatus(item.stock || 0);
                      return (
                        <tr
                          key={item.id}
                          className="group hover:bg-indigo-50/30 transition-colors duration-150"
                        >
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div
                                className={`h-11 w-11 shrink-0 rounded-xl bg-gradient-to-br ${categoryGradients[item.category] ||
                                  "from-indigo-500 to-purple-600"
                                  } flex items-center justify-center shadow-sm overflow-hidden`}
                              >
                                {item.imageUrl ? (
                                  <img
                                    src={item.imageUrl}
                                    alt={item.name}
                                    className="h-full w-full object-contain p-1"
                                    onError={(e) => {
                                      (e.target as HTMLImageElement).style.display = "none";
                                    }}
                                  />
                                ) : (
                                  <ImageIcon className="size-5 text-white/80" />
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="font-bold text-sm text-slate-800 truncate max-w-[220px]">
                                  {item.name}
                                </p>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                  <span className="text-[10px] text-slate-400 truncate max-w-[180px]">
                                    {item.description?.substring(0, 60)}
                                    {(item.description?.length || 0) > 60 ? "..." : ""}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-4">
                            <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-lg">
                              {item.category}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-right">
                            <span className="font-black text-slate-900 text-sm">
                              {formatPrice(item.price)}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-center">
                            <span
                              className={`text-[10px] font-bold px-2 py-1 rounded-lg ${stockStatus.color
                                }`}
                            >
                              {stockStatus.label}
                            </span>
                            <p className="text-[10px] text-slate-400 mt-0.5 font-medium">
                              {item.stock || 0} units
                            </p>
                          </td>
                          <td className="px-5 py-4 text-center">
                            <div className="flex items-center justify-center gap-1">
                              <Star className="size-3.5 text-amber-400 fill-amber-400" />
                              <span className="text-sm font-bold text-slate-700">
                                {(item.rating || 0).toFixed(1)}
                              </span>
                            </div>
                          </td>
                          <td className="px-5 py-4 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                onClick={() => openEditDialog(item)}
                                className="h-8 w-8 rounded-lg border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 flex items-center justify-center transition-all cursor-pointer"
                                title="Edit item"
                              >
                                <Edit3 className="size-3.5" />
                              </button>
                              <DropdownMenu>
                                <DropdownMenuTrigger
                                  className="h-8 w-8 rounded-lg border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-400 hover:text-slate-600 flex items-center justify-center transition-all cursor-pointer"
                                >
                                  <MoreVertical className="size-3.5" />
                                </DropdownMenuTrigger>
                                <DropdownMenuContent className="rounded-xl border-slate-200 shadow-lg p-1.5 min-w-[160px]">
                                  <DropdownMenuLabel className="text-[10px] font-bold text-slate-500 uppercase tracking-wider px-2 py-1.5">
                                    Actions
                                  </DropdownMenuLabel>
                                  <DropdownMenuSeparator className="bg-slate-100" />
                                  <DropdownMenuItem
                                    onClick={() => openEditDialog(item)}
                                    className="rounded-lg text-sm cursor-pointer"
                                  >
                                    <Edit3 className="size-3.5 mr-2 text-indigo-500" />
                                    Edit Item
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    onClick={() => openDeleteDialog(item.id)}
                                    className="rounded-lg text-sm text-red-600 cursor-pointer"
                                  >
                                    <Trash2 className="size-3.5 mr-2 text-red-500" />
                                    Delete Item
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Mobile Cards */}
            {!loading && filteredItems.length > 0 && (
              <div className="sm:hidden divide-y divide-slate-100">
                {filteredItems.map((item) => {
                  const stockStatus = getStockStatus(item.stock || 0);
                  return (
                    <div key={item.id} className="p-4 hover:bg-slate-50 transition-colors">
                      <div className="flex items-start gap-3">
                        <div
                          className={`h-14 w-14 shrink-0 rounded-xl bg-gradient-to-br ${categoryGradients[item.category] ||
                            "from-indigo-500 to-purple-600"
                            } flex items-center justify-center shadow-sm overflow-hidden`}
                        >
                          {item.imageUrl ? (
                            <img
                              src={item.imageUrl}
                              alt={item.name}
                              className="h-full w-full object-contain p-1"
                            />
                          ) : (
                            <ImageIcon className="size-6 text-white/80" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="font-bold text-sm text-slate-800">
                                {item.name}
                              </p>
                              <span className="text-[10px] font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded mt-1 inline-block">
                                {item.category}
                              </span>
                            </div>
                            <span className="font-black text-sm text-slate-900">
                              {formatPrice(item.price)}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 mt-2">
                            <span
                              className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${stockStatus.color
                                }`}
                            >
                              {stockStatus.label}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {item.stock || 0} units
                            </span>
                            <span className="flex items-center gap-0.5 text-[10px] text-slate-500">
                              <Star className="size-3 text-amber-400 fill-amber-400" />
                              {(item.rating || 0).toFixed(1)}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 mt-3">
                            <button
                              onClick={() => openEditDialog(item)}
                              className="flex-1 h-8 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-[10px] rounded-lg border border-indigo-200 transition-colors cursor-pointer"
                            >
                              <Edit3 className="size-3 inline mr-1" />
                              Edit
                            </button>
                            <button
                              onClick={() => openDeleteDialog(item.id)}
                              className="flex-1 h-8 bg-red-50 hover:bg-red-100 text-red-600 font-bold text-[10px] rounded-lg border border-red-200 transition-colors cursor-pointer"
                            >
                              <Trash2 className="size-3 inline mr-1" />
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>

          {filteredItems.length > 0 && (
            <CardFooter className="px-4 sm:px-6 py-3 border-t border-slate-100 bg-slate-50/50">
              <p className="text-[11px] text-slate-500 font-medium">
                Showing <span className="font-bold text-slate-700">{filteredItems.length}</span> of{" "}
                <span className="font-bold text-slate-700">{items.length}</span> total items
              </p>
            </CardFooter>
          )}
        </Card>
      </main>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="sm:max-w-2xl w-[calc(100%-1.5rem)] max-h-[90vh] overflow-y-auto p-0 ring-1 ring-slate-200/50 shadow-2xl rounded-2xl bg-white">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-400 via-orange-500 to-red-500 rounded-t-2xl" />
          <div className="p-6 sm:p-8">
            <DialogHeader className="mb-6">
              <div className="flex items-center gap-3 mb-1">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-md shadow-amber-200/50">
                  <Edit3 className="size-5 text-white" />
                </div>
                <div>
                  <DialogTitle className="text-xl sm:text-2xl font-bold text-slate-800 tracking-tight">
                    Edit Product
                  </DialogTitle>
                  <DialogDescription className="text-sm text-slate-500 mt-0.5">
                    Update the details for{" "}
                    <span className="font-bold text-slate-700">
                      {selectedItem?.name}
                    </span>
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                {/* Name */}
                <div className="space-y-2">
                  <Label
                    htmlFor="edit-name"
                    className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5"
                  >
                    Product Name
                  </Label>
                  <Input
                    id="edit-name"
                    name="name"
                    value={editForm.name}
                    onChange={handleEditChange}
                    placeholder="Product name"
                    className={`h-11 rounded-xl border-2 bg-slate-50/50 text-sm transition-all ${editErrors.name
                        ? "border-red-300 focus:border-red-500"
                        : "border-slate-200 focus:border-indigo-400"
                      }`}
                  />
                  {editErrors.name && (
                    <p className="text-xs text-red-500 flex items-center gap-1 mt-1">
                      <AlertCircle className="size-3" />
                      {editErrors.name}
                    </p>
                  )}
                </div>

                {/* Category */}
                <div className="space-y-2">
                  <Label
                    htmlFor="edit-category"
                    className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5"
                  >
                    Category
                  </Label>
                  <Select
                    defaultValue={editForm.category}
                    value={editForm.category}
                    onValueChange={handleEditCategoryChange}
                  >
                    <SelectTrigger
                      id="edit-category"
                      className={`h-11 w-full rounded-xl border-2 bg-slate-50/50 text-sm px-3 ${editErrors.category
                          ? "border-red-300"
                          : "border-slate-200"
                        }`}
                    >
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-slate-200 shadow-xl">
                      <SelectItem value="none">Select category</SelectItem>
                      {CATEGORIES.filter((c) => c !== "All").map((cat) => (
                        <SelectItem
                          key={cat}
                          value={cat}
                          className="text-sm py-2.5 px-3 rounded-lg cursor-pointer"
                        >
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {editErrors.category && (
                    <p className="text-xs text-red-500 flex items-center gap-1 mt-1">
                      <AlertCircle className="size-3" />
                      {editErrors.category}
                    </p>
                  )}
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label
                  htmlFor="edit-description"
                  className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5"
                >
                  Description
                </Label>
                <Textarea
                  id="edit-description"
                  name="description"
                  value={editForm.description}
                  onChange={handleEditChange}
                  placeholder="Product description..."
                  rows={3}
                  className="min-h-[80px] rounded-xl border-2 border-slate-200 bg-slate-50/50 text-sm transition-all focus:border-indigo-400 resize-y"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                {/* Price */}
                <div className="space-y-2">
                  <Label
                    htmlFor="edit-price"
                    className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5"
                  >
                    Price (USD)
                  </Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-semibold text-sm">
                      $
                    </span>
                    <Input
                      id="edit-price"
                      name="price"
                      type="number"
                      step="0.01"
                      min="0"
                      value={editForm.price}
                      onChange={handleEditChange}
                      placeholder="0.00"
                      className={`h-11 pl-8 pr-3 rounded-xl border-2 bg-slate-50/50 text-sm transition-all ${editErrors.price
                          ? "border-red-300 focus:border-red-500"
                          : "border-slate-200 focus:border-indigo-400"
                        }`}
                    />
                  </div>
                  {editErrors.price && (
                    <p className="text-xs text-red-500 flex items-center gap-1 mt-1">
                      <AlertCircle className="size-3" />
                      {editErrors.price}
                    </p>
                  )}
                </div>

                {/* Stock */}
                <div className="space-y-2">
                  <Label
                    htmlFor="edit-stock"
                    className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5"
                  >
                    Stock Quantity
                  </Label>
                  <Input
                    id="edit-stock"
                    name="stock"
                    type="number"
                    min="0"
                    step="1"
                    value={editForm.stock}
                    onChange={handleEditChange}
                    placeholder="0"
                    className={`h-11 rounded-xl border-2 bg-slate-50/50 text-sm transition-all ${editErrors.stock
                        ? "border-red-300 focus:border-red-500"
                        : "border-slate-200 focus:border-indigo-400"
                      }`}
                  />
                  {editErrors.stock && (
                    <p className="text-xs text-red-500 flex items-center gap-1 mt-1">
                      <AlertCircle className="size-3" />
                      {editErrors.stock}
                    </p>
                  )}
                </div>
              </div>

              {/* Image URL */}
              <div className="space-y-2">
                <Label
                  htmlFor="edit-imageUrl"
                  className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5"
                >
                  Image URL
                </Label>
                <Input
                  id="edit-imageUrl"
                  name="imageUrl"
                  value={editForm.imageUrl}
                  onChange={handleEditChange}
                  placeholder="/images/product.png or https://..."
                  className="h-11 rounded-xl border-2 border-slate-200 bg-slate-50/50 text-sm transition-all focus:border-indigo-400"
                />
              </div>

              {/* Badge */}
              <div className="space-y-2">
                <Label
                  htmlFor="edit-badge"
                  className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5"
                >
                  Badge Label
                </Label>
              </div>
            </div>

            <DialogFooter className="mt-8 pt-6 border-t border-slate-100 -mx-6 sm:-mx-8 px-6 sm:px-8 -mb-6 sm:-mb-8 pb-6 sm:pb-8 bg-slate-50/50 rounded-b-2xl">
              <div className="flex flex-col-reverse sm:flex-row items-center gap-3 w-full">
                <DialogClose
                  render={
                    <Button
                      variant="outline"
                      disabled={editSubmitting}
                      className="w-full sm:w-auto rounded-xl h-11 px-6 border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
                    >
                      Cancel
                    </Button>
                  }
                />
                <Button
                  onClick={handleEditSubmit}
                  disabled={editSubmitting}
                  className="w-full sm:w-auto rounded-xl h-11 px-8 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-semibold shadow-lg shadow-amber-200/50 disabled:opacity-60 transition-all cursor-pointer"
                >
                  {editSubmitting ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="size-4 animate-spin" />
                      Saving Changes...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Edit3 className="size-4" />
                      Save Changes
                    </span>
                  )}
                </Button>
              </div>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="sm:max-w-md rounded-2xl p-6 bg-white">
          <AlertDialogHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center">
                <AlertCircle className="size-6 text-red-600" />
              </div>
              <div>
                <AlertDialogTitle className="text-lg font-bold text-slate-800">
                  Delete Item
                </AlertDialogTitle>
                <AlertDialogDescription className="text-sm text-slate-500 mt-0.5">
                  Are you sure you want to delete this item? This action cannot be
                  undone.
                </AlertDialogDescription>
              </div>
            </div>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex flex-col sm:flex-row gap-2 mt-4">
            <AlertDialogCancel
              className="w-full sm:w-auto rounded-xl border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
              disabled={deleteLoading}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={deleteLoading}
              className="w-full sm:w-auto rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold cursor-pointer disabled:opacity-60"
            >
              {deleteLoading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="size-4 animate-spin" />
                  Deleting...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Trash2 className="size-4" />
                  Delete Item
                </span>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
