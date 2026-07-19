"use client";

import React, { useState, useEffect } from "react";
import {
  PackagePlus,
  Image,
  Type,
  AlignLeft,
  DollarSign,
  Grid3X3,
  Layers,
  Calendar,
  Sparkles,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Upload,
} from "lucide-react";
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
import { Button } from "@/components/ui/button";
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
import { toast } from "sonner";

interface FormData {
  name: string;
  description: string;
  price: string;
  category: string;
  imageUrl: string;
  stock: string;
  createdAt: string;
}

interface FormErrors {
  name?: string;
  description?: string;
  price?: string;
  category?: string;
  imageUrl?: string;
  stock?: string;
}

const CATEGORIES = ["Audio", "Wearables", "Accessories", "Office", "Home"];

const defaultForm: FormData = {
  name: "",
  description: "",
  price: "",
  category: "",
  imageUrl: "",
  stock: "0",
  createdAt: new Date().toISOString().split("T")[0],
};

function generateId(): string {
  return `item-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
}

function validateForm(data: FormData): FormErrors {
  const errors: FormErrors = {};

  if (!data.name.trim()) {
    errors.name = "Item name is required";
  } else if (data.name.trim().length < 2) {
    errors.name = "Name must be at least 2 characters";
  }

  if (!data.description.trim()) {
    errors.description = "Description is required";
  } else if (data.description.trim().length < 10) {
    errors.description = "Please write at least 10 characters";
  }

  if (!data.price) {
    errors.price = "Price is required";
  } else if (isNaN(Number(data.price)) || Number(data.price) <= 0) {
    errors.price = "Enter a valid price greater than 0";
  }

  if (!data.category) {
    errors.category = "Please select a category";
  }

  if (!data.imageUrl.trim()) {
    errors.imageUrl = "Image URL is required";
  } else if (
    !data.imageUrl.startsWith("http://") &&
    !data.imageUrl.startsWith("https://") &&
    !data.imageUrl.startsWith("/")
  ) {
    errors.imageUrl = "Enter a valid URL (http, https, or relative path)";
  }

  if (!data.stock) {
    errors.stock = "Stock count is required";
  } else if (isNaN(Number(data.stock)) || Number(data.stock) < 0) {
    errors.stock = "Stock must be a non-negative number";
  }

  return errors;
}

interface AdditemDialogboxProps {
  children?: React.ReactNode;
  onItemAdded?: () => void;
}

const AdditemDialogbox: React.FC<AdditemDialogboxProps> = ({
  children,
  onItemAdded,
}) => {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<FormData>(defaultForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Set<string>>(new Set());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [previewImage, setPreviewImage] = useState(false);

  useEffect(() => {
    if (!open) {
      setForm(defaultForm);
      setErrors({});
      setTouched(new Set());
      setIsSubmitted(false);
      setIsSubmitting(false);
      setPreviewImage(false);
    }
  }, [open]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (touched.has(name)) {
      const updated = { ...form, [name]: value };
      const newErrors = validateForm(updated);
      setErrors((prev) => ({
        ...prev,
        [name]: newErrors[name as keyof FormErrors],
      }));
    }
  };

  const handleCategoryChange = (value: string | null) => {
    setForm((prev) => ({ ...prev, category: value || "" }));
    setTouched((prev) => new Set(prev).add("category"));
    if (value) {
      setErrors((prev) => ({ ...prev, category: undefined }));
    }
  };

  const handleBlur = (
    e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name } = e.target;
    setTouched((prev) => new Set(prev).add(name));
    const newErrors = validateForm(form);
    setErrors((prev) => ({
      ...prev,
      [name]: newErrors[name as keyof FormErrors],
    }));
  };

  const handleSubmit = async () => {
    const validationErrors = validateForm(form);
    setErrors(validationErrors);
    setTouched(
      new Set([
        "name",
        "description",
        "price",
        "category",
        "imageUrl",
        "stock",
      ])
    );
    if (Object.keys(validationErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const payload = {
        id: generateId(),
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        category: form.category,
        imageUrl: form.imageUrl.trim(),
        stock: Number(form.stock),
        rating: 0,
        reviewsCount: 0,
        gradient: "from-indigo-500 to-purple-600",
        badge: "New",
        createdAt: form.createdAt || new Date().toISOString(),
      };
      const res = await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.error || "Failed to save item");
      }
      setIsSubmitted(true);
      toast.success(
        <div className="flex items-center gap-2">
          <CheckCircle2 className="size-4 text-emerald-500" />
          <span>
            <strong>{form.name}</strong> added successfully!
          </span>
        </div>,
        { duration: 4000 }
      );
      onItemAdded?.();
      setTimeout(() => setOpen(false), 1200);
    } catch (err: any) {
      toast.error(
        <div className="flex items-center gap-2">
          <AlertCircle className="size-4 text-red-500" />
          <span>{err.message || "Something went wrong"}</span>
        </div>,
        { duration: 5000 }
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const showPreview = form.imageUrl && (previewImage || form.imageUrl.length > 5);

  const triggerElement = React.isValidElement(children) ? (
    children
  ) : (
    <Button className="gap-2 bg-linear-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-lg shadow-indigo-200/50 transition-all duration-300 rounded-xl px-5 cursor-pointer">
      <PackagePlus className="size-4" />
      <span>Add Item</span>
    </Button>
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={triggerElement} />
      <DialogContent className="sm:max-w-2xl w-[calc(100%-1.5rem)] max-h-[90vh] overflow-y-auto p-0 ring-1 ring-slate-200/50 shadow-2xl rounded-2xl bg-white dark:bg-slate-900">
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-linear-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-t-2xl" />
        <div className="p-6 sm:p-8">
          <DialogHeader className="mb-6">
            <div className="flex items-center gap-3 mb-1">
              <div className="h-10 w-10 rounded-xl bg-linear-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-md shadow-indigo-200/50">
                <PackagePlus className="size-5 text-white" />
              </div>
              <div>
                <DialogTitle className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">
                  Add New Product
                </DialogTitle>
                <DialogDescription className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                  Fill in the details below to expand your catalog.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          {isSubmitted && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm rounded-2xl">
              <div className="h-20 w-20 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mb-4">
                <CheckCircle2 className="size-10 text-emerald-500 animate-in zoom-in-50 duration-300" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">
                Product Added!
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                {form.name} is now live in your store.
              </p>
            </div>
          )}

          <div className={`space-y-6 ${isSubmitted ? "opacity-20 pointer-events-none" : ""}`}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Type className="size-3.5" />
                  Product Name
                </Label>
                <div className="relative">
                  <Input
                    id="name" name="name" value={form.name}
                    onChange={handleChange} onBlur={handleBlur}
                    placeholder="e.g. Nova Wireless Speaker"
                    className={`h-11 pl-3 pr-10 rounded-xl border-2 bg-slate-50/50 dark:bg-slate-800/50 text-sm transition-all duration-200 focus:bg-white dark:focus:bg-slate-800 ${errors.name && touched.has("name") ? "border-red-300 dark:border-red-700 focus:border-red-500 focus:ring-red-500/20" : "border-slate-200 dark:border-slate-700 focus:border-indigo-400 focus:ring-indigo-500/20"}`}
                  />
                  {form.name && (
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 font-medium">{form.name.length}</span>
                  )}
                </div>
                {errors.name && touched.has("name") && (
                  <p className="text-xs text-red-500 flex items-center gap-1 mt-1"><AlertCircle className="size-3" />{errors.name}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="category" className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Grid3X3 className="size-3.5" />
                  Category
                </Label>
                <Select value={form.category} onValueChange={handleCategoryChange}>
                  <SelectTrigger
                    id="category"
                    className={`h-11 w-full rounded-xl border-2 bg-slate-50/50 dark:bg-slate-800/50 text-sm transition-all duration-200 px-3 ${errors.category && touched.has("category") ? "border-red-300 dark:border-red-700" : "border-slate-200 dark:border-slate-700"}`}
                  >
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-slate-200 dark:border-slate-700 shadow-xl">
                    {CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat} className="text-sm py-2.5 px-3 rounded-lg cursor-pointer data-[highlighted]:bg-indigo-50 dark:data-[highlighted]:bg-indigo-900/20">{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.category && touched.has("category") && (
                  <p className="text-xs text-red-500 flex items-center gap-1 mt-1"><AlertCircle className="size-3" />{errors.category}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <AlignLeft className="size-3.5" />
                Description
              </Label>
              <div className="relative">
                <Textarea
                  id="description" name="description" value={form.description}
                  onChange={handleChange} onBlur={handleBlur}
                  placeholder="Describe your product in detail - features, materials, dimensions, etc."
                  rows={4}
                  className={`min-h-[100px] rounded-xl border-2 bg-slate-50/50 dark:bg-slate-800/50 text-sm transition-all duration-200 resize-y focus:bg-white dark:focus:bg-slate-800 ${errors.description && touched.has("description") ? "border-red-300 dark:border-red-700 focus:border-red-500 focus:ring-red-500/20" : "border-slate-200 dark:border-slate-700 focus:border-indigo-400 focus:ring-indigo-500/20"}`}
                />
                <span className="absolute bottom-3 right-3 text-[10px] text-slate-400 font-medium">{form.description.length}</span>
              </div>
              {errors.description && touched.has("description") && (
                <p className="text-xs text-red-500 flex items-center gap-1 mt-1"><AlertCircle className="size-3" />{errors.description}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              <div className="space-y-2">
                <Label htmlFor="price" className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <DollarSign className="size-3.5" />
                  Price (USD)
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-semibold text-sm">$</span>
                  <Input
                    id="price" name="price" type="number" step="0.01" min="0" value={form.price}
                    onChange={handleChange} onBlur={handleBlur} placeholder="0.00"
                    className={`h-11 pl-8 pr-10 rounded-xl border-2 bg-slate-50/50 dark:bg-slate-800/50 text-sm transition-all duration-200 focus:bg-white dark:focus:bg-slate-800 ${errors.price && touched.has("price") ? "border-red-300 dark:border-red-700 focus:border-red-500 focus:ring-red-500/20" : "border-slate-200 dark:border-slate-700 focus:border-indigo-400 focus:ring-indigo-500/20"}`}
                  />
                  {form.price && (
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-emerald-600 font-bold">USD</span>
                  )}
                </div>
                {errors.price && touched.has("price") && (
                  <p className="text-xs text-red-500 flex items-center gap-1 mt-1"><AlertCircle className="size-3" />{errors.price}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="stock" className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Layers className="size-3.5" />
                  Stock Quantity
                </Label>
                <div className="relative">
                  <Input
                    id="stock" name="stock" type="number" min="0" step="1" value={form.stock}
                    onChange={handleChange} onBlur={handleBlur} placeholder="0"
                    className={`h-11 pl-3 pr-10 rounded-xl border-2 bg-slate-50/50 dark:bg-slate-800/50 text-sm transition-all duration-200 focus:bg-white dark:focus:bg-slate-800 ${errors.stock && touched.has("stock") ? "border-red-300 dark:border-red-700 focus:border-red-500 focus:ring-red-500/20" : "border-slate-200 dark:border-slate-700 focus:border-indigo-400 focus:ring-indigo-500/20"}`}
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 font-medium">units</span>
                </div>
                {errors.stock && touched.has("stock") && (
                  <p className="text-xs text-red-500 flex items-center gap-1 mt-1"><AlertCircle className="size-3" />{errors.stock}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="imageUrl" className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Image className="size-3.5" />
                Image URL
              </Label>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><Upload className="size-4" /></span>
                  <Input
                    id="imageUrl" name="imageUrl" value={form.imageUrl}
                    onChange={handleChange} onBlur={handleBlur}
                    placeholder="/images/product.png or https://..."
                    className={`h-11 pl-10 pr-3 rounded-xl border-2 bg-slate-50/50 dark:bg-slate-800/50 text-sm transition-all duration-200 focus:bg-white dark:focus:bg-slate-800 ${errors.imageUrl && touched.has("imageUrl") ? "border-red-300 dark:border-red-700 focus:border-red-500 focus:ring-red-500/20" : "border-slate-200 dark:border-slate-700 focus:border-indigo-400 focus:ring-indigo-500/20"}`}
                  />
                </div>
                {showPreview && (
                  <button
                    type="button"
                    onClick={() => setPreviewImage(!previewImage)}
                    className={`shrink-0 h-11 px-3 rounded-xl border-2 transition-all duration-200 flex items-center gap-2 text-xs font-medium cursor-pointer ${previewImage ? "border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-300" : "border-slate-200 bg-slate-50 text-slate-500 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"}`}
                  >
                    <Image className="size-4" />
                    {previewImage ? "Hide" : "Preview"}
                  </button>
                )}
              </div>
              {errors.imageUrl && touched.has("imageUrl") && (
                <p className="text-xs text-red-500 flex items-center gap-1 mt-1"><AlertCircle className="size-3" />{errors.imageUrl}</p>
              )}

              {showPreview && previewImage && (
                <div className="mt-3 relative rounded-xl overflow-hidden border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
                  <div className="aspect-video max-h-48 flex items-center justify-center bg-linear-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900">
                    <img
                      src={form.imageUrl}
                      alt="Preview"
                      className="max-h-full max-w-full object-contain p-2"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 24 24' fill='none' stroke='%239ca3af' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect width='18' height='18' x='3' y='3' rx='2' ry='2'/%3E%3Ccircle cx='9' cy='9' r='2'/%3E%3Cpath d='m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21'/%3E%3C/svg%3E";
                      }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="createdAt" className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Calendar className="size-3.5" />
                Created Date
              </Label>
              <div className="relative max-w-xs">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><Calendar className="size-4" /></span>
                <Input
                  id="createdAt" name="createdAt" type="date" value={form.createdAt}
                  onChange={handleChange}
                  className="h-11 pl-10 pr-3 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-sm transition-all duration-200 focus:bg-white dark:focus:bg-slate-800 focus:border-indigo-400 focus:ring-indigo-500/20 w-full"
                />
              </div>
            </div>
          </div>

          <DialogFooter className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 -mx-6 sm:-mx-8 px-6 sm:px-8 -mb-6 sm:-mb-8 pb-6 sm:pb-8 bg-slate-50/50 dark:bg-slate-800/30 rounded-b-2xl">
            <div className="flex flex-col-reverse sm:flex-row items-center gap-3 w-full">
              <DialogClose
                render={
                  <Button
                    variant="outline"
                    disabled={isSubmitting}
                    className="w-full sm:w-auto rounded-xl h-11 px-6 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Cancel
                  </Button>
                }
              />
              <Button
                onClick={handleSubmit}
                disabled={isSubmitting || isSubmitted}
                className="w-full sm:w-auto rounded-xl h-11 px-8 bg-linear-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold shadow-lg shadow-indigo-200/50 dark:shadow-indigo-900/30 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-300 cursor-pointer"
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-2"><Loader2 className="size-4 animate-spin" />Adding Product...</span>
                ) : isSubmitted ? (
                  <span className="flex items-center gap-2"><CheckCircle2 className="size-4" />Added!</span>
                ) : (
                  <span className="flex items-center gap-2"><Sparkles className="size-4" />Add Product</span>
                )}
              </Button>
            </div>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AdditemDialogbox;
