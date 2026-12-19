"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Plus,
  Trash2,
  Edit3,
  X,
  Check,
  Eye,
  Upload,
  Image as ImageIcon,
  Loader2,
  Sparkles,
  Search,
  AlertCircle,
  RefreshCw,
  Copy,
  Download,
} from "lucide-react";
import { downloadCsv } from "@/lib/format";

interface ProductRow {
  id: string;
  productCode?: string | null;
  name: string;
  slug: string;
  headline?: string | null;
  description?: string | null;
  fabricCare?: string | null;
  basePrice: number;
  salePrice?: number | null;
  isPublished: boolean;
  isFeatured?: boolean;
  inShowroom: boolean;
  images: { url: string; isFront: boolean; isBack: boolean }[];
  variants: { id: string; size: string; color?: string; stock: number }[];
  category?: { id: string; name: string; slug: string } | null;
  collection?: { id: string; name: string; slug: string } | null;
  categoryId?: string | null;
  collectionId?: string | null;
}

interface TaxonomyItem {
  id: string;
  name: string;
  slug: string;
}

const DEFAULT_SIZES = [
  { size: "XS", stock: 5 },
  { size: "S", stock: 10 },
  { size: "M", stock: 10 },
  { size: "L", stock: 6 },
  { size: "XL", stock: 4 },
];

const initialFormState = {
  name: "",
  slug: "",
  headline: "",
  description: "",
  fabricCare: "100% Handloom Chanderi Silk. Dry Clean Only.",
  basePrice: "",
  salePrice: "",
  categoryId: "",
  collectionId: "",
  frontImage: "",
  backImage: "",
  color: "Atelier Rose",
  isPublished: true,
  isFeatured: false,
  inShowroom: true,
  sizes: DEFAULT_SIZES,
};

function isValidImageSrc(src?: string | null): src is string {
  if (!src) return false;
  const trimmed = src.trim();
  return (
    trimmed.startsWith("/") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:image/")
  );
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

async function prepareImageForUpload(file: File): Promise<File> {
  if (file.size <= 250 * 1024 || file.type === "image/gif") {
    return file;
  }

  try {
    const objectUrl = URL.createObjectURL(file);
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new window.Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = objectUrl;
    });
    URL.revokeObjectURL(objectUrl);

    const maxDim = 1200;
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const width = Math.round(img.width * scale);
    const height = Math.round(img.height * scale);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;

    ctx.drawImage(img, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.82)
    );
    if (!blob || blob.size >= file.size) return file;

    const baseName = file.name.replace(/\.[^.]+$/, "");
    return new File([blob], `${baseName}.jpg`, { type: "image/jpeg" });
  } catch {
    return file;
  }
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [categories, setCategories] = useState<TaxonomyItem[]>([]);
  const [collections, setCollections] = useState<TaxonomyItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState<
    "ALL" | "PUBLISHED" | "DRAFT" | "SHOWROOM"
  >("ALL");

  // Modal & Form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [editingProductCode, setEditingProductCode] = useState<string | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [form, setForm] = useState(initialFormState);

  // Delete confirmation modal
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Quick status toggling state
  const [togglingId, setTogglingId] = useState<string | null>(null);

  // Upload states
  const [isUploadingFront, setIsUploadingFront] = useState(false);
  const [isUploadingBack, setIsUploadingBack] = useState(false);

  // Toast feedback
  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const frontInputRef = useRef<HTMLInputElement>(null);
  const backInputRef = useRef<HTMLInputElement>(null);

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 4500);
  };

  const loadData = async (silent = false) => {
    if (!silent) setIsRefreshing(true);
    try {
      const [resProd, resCat, resCol] = await Promise.all([
        fetch("/api/products?includeUnpublished=true", { cache: "no-store" }),
        fetch("/api/categories", { cache: "no-store" }),
        fetch("/api/collections", { cache: "no-store" }),
      ]);
      const [dataProd, dataCat, dataCol] = await Promise.all([
        resProd.json(),
        resCat.json(),
        resCol.json(),
      ]);

      if (dataProd.success) setProducts(dataProd.products);
      if (dataCat.success) setCategories(dataCat.categories);
      if (dataCol.success) setCollections(dataCol.collections);
    } catch (e) {
      console.error(e);
      showToast("error", "Failed to load catalogue from database.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadData(true);
  }, []);

  const handleFileUpload = async (file: File, type: "front" | "back") => {
    if (!file) return;

    if (type === "front") setIsUploadingFront(true);
    else setIsUploadingBack(true);

    try {
      const preparedFile = await prepareImageForUpload(file);
      const formData = new FormData();
      formData.append("file", preparedFile);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json().catch(() => null);
      if (res.ok && data?.success && data?.url) {
        setForm((prev) => ({
          ...prev,
          [type === "front" ? "frontImage" : "backImage"]: data.url,
        }));
        showToast(
          "success",
          `${type === "front" ? "Front" : "Back"} image uploaded successfully.`
        );
      } else {
        showToast(
          "error",
          data?.error || `Image upload failed (${res.status}).`
        );
      }
    } catch (err) {
      console.error("Upload error:", err);
      showToast("error", "Network error while uploading image.");
    } finally {
      if (type === "front") setIsUploadingFront(false);
      else setIsUploadingBack(false);
    }
  };

  const openCreateModal = () => {
    setEditingProductId(null);
    setEditingProductCode(null);
    setSlugTouched(false);
    setForm({
      ...initialFormState,
      categoryId: categories[0]?.id || "",
      sizes: DEFAULT_SIZES.map((s) => ({ ...s })),
    });
    setIsModalOpen(true);
  };

  const handleEditClick = (p: ProductRow) => {
    setEditingProductId(p.id);
    setEditingProductCode(p.productCode || null);
    setSlugTouched(true);
    const front =
      p.images.find((img) => img.isFront)?.url || p.images[0]?.url || "";
    const back =
      p.images.find((img) => img.isBack)?.url || p.images[1]?.url || "";

    const mappedSizes = DEFAULT_SIZES.map((def) => {
      const match = p.variants.find((v) => v.size === def.size);
      return { size: def.size, stock: match ? match.stock : 0 };
    });

    setForm({
      name: p.name,
      slug: p.slug,
      headline: p.headline || "",
      description: p.description || "",
      fabricCare: p.fabricCare || "",
      basePrice: p.basePrice.toString(),
      salePrice: p.salePrice ? p.salePrice.toString() : "",
      categoryId: p.category?.id || p.categoryId || "",
      collectionId: p.collection?.id || p.collectionId || "",
      frontImage: front,
      backImage: back,
      color: p.variants[0]?.color || "Atelier Silk",
      isPublished: p.isPublished,
      isFeatured: Boolean(p.isFeatured),
      inShowroom: p.inShowroom,
      sizes: mappedSizes,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.frontImage.trim()) {
      showToast("error", "Please upload or provide a Front View Image URL.");
      return;
    }
    setIsSubmitting(true);

    try {
      const url = editingProductId
        ? `/api/products/${editingProductId}`
        : "/api/products";
      const method = editingProductId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json().catch(() => null);
      if (res.ok && data?.success) {
        setIsModalOpen(false);
        setEditingProductId(null);
        setForm(initialFormState);
        showToast(
          "success",
          editingProductId
            ? "Silhouette updated & synced to storefront."
            : "New silhouette published to catalogue."
        );
        await loadData();
      } else {
        showToast("error", data?.error || "Failed to save silhouette.");
      }
    } catch (e) {
      console.error(e);
      showToast("error", "Network error saving silhouette.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickToggle = async (
    id: string,
    field: "isPublished" | "inShowroom",
    nextValue: boolean
  ) => {
    setTogglingId(`${id}-${field}`);
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: nextValue }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.success) {
        setProducts((prev) =>
          prev.map((item) =>
            item.id === id ? { ...item, [field]: nextValue } : item
          )
        );
        showToast(
          "success",
          field === "isPublished"
            ? nextValue
              ? "Product published on storefront."
              : "Product moved to Draft."
            : nextValue
            ? "Added to Homepage Showroom."
            : "Removed from Homepage Showroom."
        );
      } else {
        showToast("error", data?.error || "Failed to update status.");
      }
    } catch {
      showToast("error", "Network error updating product status.");
    } finally {
      setTogglingId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);

    try {
      const res = await fetch(`/api/products/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => null);

      if (res.ok && data?.success) {
        setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
        showToast(
          "success",
          `"${deleteTarget.name}" permanently removed from catalogue.`
        );
        setDeleteTarget(null);
        await loadData(true);
      } else {
        showToast(
          "error",
          data?.error || "Failed to delete product. Please try again."
        );
      }
    } catch (e) {
      console.error(e);
      showToast("error", "Network error deleting product.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      showToast("success", `Product code copied: ${code}`);
    } catch {
      showToast("error", "Could not copy product code.");
    }
  };

  const handleExportCsv = () => {
    downloadCsv(
      `endi-products-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        "Product Code",
        "Name",
        "Slug",
        "Category",
        "Collection",
        "Base Price",
        "Sale Price",
        "Total Stock",
        "Published",
        "Showroom",
      ],
      filteredProducts.map((p) => [
        p.productCode || "",
        p.name,
        p.slug,
        p.category?.name || "",
        p.collection?.name || "",
        p.basePrice,
        p.salePrice || "",
        p.variants.reduce((acc, v) => acc + v.stock, 0),
        p.isPublished ? "Yes" : "No",
        p.inShowroom ? "Yes" : "No",
      ])
    );
    showToast("success", `Exported ${filteredProducts.length} products to CSV.`);
  };

  const filteredProducts = products.filter((p) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      (p.productCode || "").toLowerCase().includes(q) ||
      p.slug.toLowerCase().includes(q) ||
      (p.category?.name || "").toLowerCase().includes(q);

    const matchesCategory =
      categoryFilter === "ALL" ||
      p.category?.id === categoryFilter ||
      p.categoryId === categoryFilter;

    const matchesStatus =
      statusFilter === "ALL" ||
      (statusFilter === "PUBLISHED" && p.isPublished) ||
      (statusFilter === "DRAFT" && !p.isPublished) ||
      (statusFilter === "SHOWROOM" && p.inShowroom);

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const publishedCount = products.filter((p) => p.isPublished).length;
  const showroomCount = products.filter((p) => p.inShowroom).length;
  const lowStockProductsCount = products.filter(
    (p) => p.variants.reduce((acc, v) => acc + v.stock, 0) <= 10
  ).length;

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-[60] max-w-md px-4 py-3 border shadow-2xl flex items-center gap-3 text-xs ${
            toast.type === "success"
              ? "bg-[#141414] border-[#39FF14] text-[#39FF14]"
              : "bg-rose-950 border-rose-500 text-rose-200"
          }`}
        >
          {toast.type === "success" ? (
            <Check className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span className="flex-1">{toast.message}</span>
          <button
            onClick={() => setToast(null)}
            className="opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-[#2A2A2A] gap-4">
        <div>
          <span className="text-[10px] tracking-[0.3em] uppercase text-[#39FF14] font-bold block mb-1">
            CATALOGUE MANAGEMENT
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#F5F3EE]">
            Garments & Silhouettes
          </h1>
          <p className="text-xs text-[#888888] mt-1">
            Create, edit, publish, upload lookbook imagery, and manage stock across all ENDI CLOTHING couture pieces.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => loadData()}
            disabled={isRefreshing}
            className="border border-[#333333] bg-[#1A1A1A] hover:border-[#F5F3EE] text-[#AAAAAA] hover:text-[#F5F3EE] px-3.5 py-2.5 text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-colors"
            title="Refresh catalogue"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`}
            />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredProducts.length === 0}
            className="border border-[#39FF14]/50 bg-[#1A1A1A] hover:bg-[#39FF14] text-[#39FF14] hover:text-[#111111] px-4 py-2.5 text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-colors disabled:opacity-40"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            className="bg-[#39FF14] text-[#111111] px-5 py-2.5 text-xs tracking-wider uppercase font-bold hover:bg-[#32e012] transition-colors flex items-center gap-2 cursor-pointer shadow-lg shadow-[#39FF14]/10"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>ADD NEW SILHOUETTE</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-4">
          <span className="text-[10px] tracking-widest uppercase text-[#888888] block">
            Total Silhouettes
          </span>
          <span className="font-serif text-2xl font-bold text-[#F5F3EE] mt-1 block">
            {products.length}
          </span>
        </div>
        <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-4">
          <span className="text-[10px] tracking-widest uppercase text-[#888888] block">
            Live on Storefront
          </span>
          <span className="font-serif text-2xl font-bold text-[#39FF14] mt-1 block">
            {publishedCount}
          </span>
        </div>
        <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-4">
          <span className="text-[10px] tracking-widest uppercase text-[#888888] block">
            Homepage Showroom
          </span>
          <span className="font-serif text-2xl font-bold text-[#F5F3EE] mt-1 block">
            {showroomCount}
          </span>
        </div>
        <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-4">
          <span className="text-[10px] tracking-widest uppercase text-[#888888] block">
            Low Stock Alerts
          </span>
          <span className="font-serif text-2xl font-bold text-amber-400 mt-1 block">
            {lowStockProductsCount}
          </span>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-[#777777] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products by code, name, slug, or category..."
              className="w-full bg-[#111111] border border-[#333333] pl-9 pr-4 py-2 text-xs text-[#F5F3EE] focus:outline-none focus:border-[#39FF14]"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-[#111111] border border-[#333333] px-3 py-2 text-xs text-[#F5F3EE] focus:outline-none focus:border-[#39FF14] cursor-pointer"
          >
            <option value="ALL">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {(["ALL", "PUBLISHED", "DRAFT", "SHOWROOM"] as const).map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 text-[10px] tracking-wider uppercase font-semibold border transition-colors cursor-pointer ${
                statusFilter === status
                  ? "bg-[#39FF14] text-[#111111] border-[#39FF14]"
                  : "bg-[#111111] text-[#888888] border-[#333333] hover:text-[#F5F3EE]"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-[#1A1A1A] border border-[#2A2A2A] overflow-hidden">
        <div className="overflow-x-auto text-xs">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-[#2A2A2A] text-[#888888] text-[10px] tracking-wider uppercase bg-[#141414]">
                <th className="py-3 px-4">Preview</th>
                <th className="py-3 px-4">Product Code</th>
                <th className="py-3 px-4">Silhouette Name</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Price (INR)</th>
                <th className="py-3 px-4">Total Stock</th>
                <th className="py-3 px-4">Visibility</th>
                <th className="py-3 px-4">Showroom</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#242424]">
              {isLoading ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-[#777777]">
                    Loading products...
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-[#777777]">
                    No silhouettes match your current filter.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => {
                  const frontImg =
                    p.images.find((img) => img.isFront)?.url ||
                    p.images[0]?.url ||
                    "";
                  const totalStock = p.variants.reduce(
                    (acc, v) => acc + v.stock,
                    0
                  );

                  return (
                    <tr
                      key={p.id}
                      className="hover:bg-[#202020] transition-colors"
                    >
                      <td className="py-3 px-4">
                        {isValidImageSrc(frontImg) ? (
                          <div className="relative w-12 h-16 bg-[#111111] border border-[#333333] overflow-hidden">
                            <Image
                              src={frontImg}
                              alt={p.name}
                              fill
                              sizes="48px"
                              className="object-cover object-top"
                            />
                          </div>
                        ) : (
                          <div className="w-12 h-16 bg-[#111111] border border-[#333333] flex items-center justify-center text-[#555555]">
                            <ImageIcon className="w-4 h-4" />
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {p.productCode ? (
                          <button
                            type="button"
                            onClick={() => handleCopyCode(p.productCode!)}
                            className="font-mono text-[11px] font-bold text-[#39FF14] bg-[#111111] border border-[#39FF14]/40 px-2 py-1 flex items-center gap-1 hover:bg-[#39FF14]/10 cursor-pointer"
                            title="Copy product code"
                          >
                            <span>{p.productCode}</span>
                            <Copy className="w-3 h-3 opacity-60" />
                          </button>
                        ) : (
                          <span className="text-[#666666] font-mono text-[10px]">
                            AUTO
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <Link
                          href={`/products/${p.slug}`}
                          target="_blank"
                          className="font-serif text-sm text-[#F5F3EE] hover:underline"
                        >
                          {p.name}
                        </Link>
                        <p className="text-[10px] text-[#777777] font-mono mt-0.5">
                          /{p.slug}
                        </p>
                      </td>
                      <td className="py-3 px-4 text-[#AAAAAA]">
                        <span>{p.category?.name || "Boutique"}</span>
                        {p.collection?.name && (
                          <span className="block text-[10px] text-[#666666]">
                            {p.collection.name}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 font-serif text-sm font-semibold text-[#F5F3EE]">
                        ₹{(p.salePrice || p.basePrice).toLocaleString("en-IN")}
                        {p.salePrice && (
                          <span className="block text-[10px] text-[#888888] line-through font-sans">
                            ₹{p.basePrice.toLocaleString("en-IN")}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`font-semibold ${
                            totalStock === 0
                              ? "text-rose-400"
                              : totalStock <= 10
                              ? "text-amber-400"
                              : "text-[#F5F3EE]"
                          }`}
                        >
                          {totalStock} pcs
                        </span>
                        <p className="text-[10px] text-[#777777]">
                          Across {p.variants.length} sizes
                        </p>
                      </td>
                      <td className="py-3 px-4">
                        <button
                          onClick={() =>
                            handleQuickToggle(
                              p.id,
                              "isPublished",
                              !p.isPublished
                            )
                          }
                          disabled={togglingId === `${p.id}-isPublished`}
                          className={`text-[9px] font-bold px-2.5 py-1 border uppercase tracking-wider cursor-pointer transition-colors ${
                            p.isPublished
                              ? "bg-emerald-950/60 text-emerald-300 border-emerald-500/50 hover:border-emerald-400"
                              : "bg-[#111111] text-[#888888] border-[#333333] hover:text-[#F5F3EE]"
                          }`}
                          title="Click to toggle storefront visibility"
                        >
                          {togglingId === `${p.id}-isPublished`
                            ? "..."
                            : p.isPublished
                            ? "PUBLISHED"
                            : "DRAFT"}
                        </button>
                      </td>
                      <td className="py-3 px-4">
                        <button
                          onClick={() =>
                            handleQuickToggle(
                              p.id,
                              "inShowroom",
                              !p.inShowroom
                            )
                          }
                          disabled={togglingId === `${p.id}-inShowroom`}
                          className={`text-[9px] font-bold px-2.5 py-1 border uppercase tracking-wider cursor-pointer transition-colors ${
                            p.inShowroom
                              ? "bg-[#111111] text-[#39FF14] border-[#39FF14]/50 hover:border-[#39FF14]"
                              : "bg-transparent text-[#666666] border-[#333333] hover:text-[#AAAAAA]"
                          }`}
                          title="Click to toggle homepage showroom"
                        >
                          {togglingId === `${p.id}-inShowroom`
                            ? "..."
                            : p.inShowroom
                            ? "HOMEPAGE"
                            : "CATALOGUE"}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap space-x-3">
                        <button
                          onClick={() => handleEditClick(p)}
                          className="text-[#AAAAAA] hover:text-[#39FF14] transition-colors cursor-pointer"
                          title="Edit silhouette & images"
                        >
                          <Edit3 className="w-4 h-4 inline" />
                        </button>
                        <Link
                          href={`/products/${p.slug}`}
                          target="_blank"
                          className="text-[#888888] hover:text-[#F5F3EE]"
                          title="View on store"
                        >
                          <Eye className="w-4 h-4 inline" />
                        </Link>
                        <button
                          onClick={() =>
                            setDeleteTarget({ id: p.id, name: p.name })
                          }
                          className="text-rose-400 hover:text-rose-300 cursor-pointer"
                          title="Delete product"
                        >
                          <Trash2 className="w-4 h-4 inline" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#1A1A1A] border border-[#333333] max-w-md w-full p-6 space-y-5 shadow-2xl text-xs">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-rose-950 border border-rose-500/40 text-rose-400 shrink-0">
                <Trash2 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-serif text-xl text-[#F5F3EE]">
                  Remove Silhouette?
                </h3>
                <p className="text-[#999999] mt-1 leading-relaxed">
                  Are you sure you want to permanently remove{" "}
                  <strong className="text-[#F5F3EE]">{deleteTarget.name}</strong>{" "}
                  from the storefront and catalogue? Past order records will be preserved.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-[#2A2A2A]">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={isDeleting}
                className="px-4 py-2 uppercase tracking-wider text-[#888888] hover:text-[#F5F3EE] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={isDeleting}
                className="bg-rose-600 hover:bg-rose-500 text-white px-5 py-2 font-bold uppercase tracking-wider cursor-pointer disabled:opacity-50 flex items-center gap-2"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>REMOVING...</span>
                  </>
                ) : (
                  <span>CONFIRM DELETE</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Silhouette Creation & Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#1A1A1A] border border-[#333333] max-w-3xl w-full p-6 sm:p-8 max-h-[92vh] overflow-y-auto shadow-2xl relative text-xs">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-6 right-6 text-lg text-[#888888] hover:text-[#F5F3EE] cursor-pointer"
            >
              ✕
            </button>

            <span className="text-[10px] tracking-widest uppercase text-[#39FF14] font-bold block mb-1">
              ATELIER ARCHIVE
            </span>
            <h2 className="font-serif text-2xl text-[#F5F3EE] mb-2">
              {editingProductId
                ? "Edit Silhouette & Imagery"
                : "Create New Silhouette"}
            </h2>
            <div className="mb-6 flex items-center gap-2 text-[10px] font-mono">
              <span className="text-[#888888] uppercase tracking-wider">
                Product Code:
              </span>
              {editingProductId && editingProductCode ? (
                <button
                  type="button"
                  onClick={() => handleCopyCode(editingProductCode)}
                  className="bg-[#111111] border border-[#39FF14]/40 text-[#39FF14] px-2 py-0.5 font-bold flex items-center gap-1 cursor-pointer"
                  title="Copy product code"
                >
                  <span>{editingProductCode}</span>
                  <Copy className="w-3 h-3" />
                </button>
              ) : (
                <span className="bg-[#111111] border border-[#333333] text-[#AAAAAA] px-2 py-0.5">
                  AUTO-GENERATED ON SAVE (e.g. ENDI-BL-0007)
                </span>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#888888] mb-1">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => {
                      const nextName = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        name: nextName,
                        ...(slugTouched ? {} : { slug: slugify(nextName) }),
                      }));
                    }}
                    placeholder="e.g. Saffron Chanderi Silk Kurta Set"
                    className="w-full bg-[#111111] border border-[#333333] p-3 text-[#F5F3EE] focus:outline-none focus:border-[#39FF14]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#888888] mb-1">
                    URL Slug
                  </label>
                  <input
                    type="text"
                    value={form.slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setForm({ ...form, slug: slugify(e.target.value) });
                    }}
                    placeholder="saffron-chanderi-kurta-set"
                    className="w-full bg-[#111111] border border-[#333333] p-3 text-[#CCCCCC] font-mono focus:outline-none focus:border-[#39FF14]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#888888] mb-1">
                    Atelier Category *
                  </label>
                  <select
                    required
                    value={form.categoryId}
                    onChange={(e) =>
                      setForm({ ...form, categoryId: e.target.value })
                    }
                    className="w-full bg-[#111111] border border-[#333333] p-3 text-[#F5F3EE] focus:outline-none focus:border-[#39FF14] cursor-pointer"
                  >
                    <option value="">Select Category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#888888] mb-1">
                    Capsule Collection
                  </label>
                  <select
                    value={form.collectionId}
                    onChange={(e) =>
                      setForm({ ...form, collectionId: e.target.value })
                    }
                    className="w-full bg-[#111111] border border-[#333333] p-3 text-[#F5F3EE] focus:outline-none focus:border-[#39FF14] cursor-pointer"
                  >
                    <option value="">None (Standard)</option>
                    {collections.map((col) => (
                      <option key={col.id} value={col.id}>
                        {col.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#888888] mb-1">
                    Colorway
                  </label>
                  <input
                    type="text"
                    value={form.color}
                    onChange={(e) => setForm({ ...form, color: e.target.value })}
                    placeholder="e.g. Lilac Rose"
                    className="w-full bg-[#111111] border border-[#333333] p-3 text-[#F5F3EE] focus:outline-none focus:border-[#39FF14]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#888888] mb-1">
                    Base Price (INR) *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={form.basePrice}
                    onChange={(e) =>
                      setForm({ ...form, basePrice: e.target.value })
                    }
                    placeholder="8500"
                    className="w-full bg-[#111111] border border-[#333333] p-3 text-[#F5F3EE] focus:outline-none focus:border-[#39FF14]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#888888] mb-1">
                    Sale Price (INR - Optional)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={form.salePrice}
                    onChange={(e) =>
                      setForm({ ...form, salePrice: e.target.value })
                    }
                    placeholder="7200"
                    className="w-full bg-[#111111] border border-[#333333] p-3 text-[#F5F3EE] focus:outline-none focus:border-[#39FF14]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#888888] mb-1">
                  Editorial Headline
                </label>
                <input
                  type="text"
                  value={form.headline}
                  onChange={(e) =>
                    setForm({ ...form, headline: e.target.value })
                  }
                  placeholder="Artisanal Chanderi Silk • Hand Embroidered Zari"
                  className="w-full bg-[#111111] border border-[#333333] p-3 text-[#F5F3EE] focus:outline-none focus:border-[#39FF14]"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#888888] mb-1">
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Detailed tailoring story, silhouette cut, lining, draping..."
                  className="w-full bg-[#111111] border border-[#333333] p-3 text-[#F5F3EE] focus:outline-none focus:border-[#39FF14]"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#888888] mb-1">
                  Fabric & Care
                </label>
                <input
                  type="text"
                  value={form.fabricCare}
                  onChange={(e) =>
                    setForm({ ...form, fabricCare: e.target.value })
                  }
                  placeholder="100% Handloom Chanderi Silk. Dry Clean Only."
                  className="w-full bg-[#111111] border border-[#333333] p-3 text-[#F5F3EE] focus:outline-none focus:border-[#39FF14]"
                />
              </div>

              {/* Size Stock Matrix */}
              <div className="bg-[#121212] border border-[#2A2A2A] p-4 space-y-2.5">
                <span className="text-[11px] uppercase tracking-wider font-bold text-[#F5F3EE] block">
                  Size & Stock Allocation
                </span>
                <div className="grid grid-cols-5 gap-2.5">
                  {form.sizes.map((s, idx) => (
                    <div key={s.size}>
                      <label className="block text-[10px] text-[#888888] uppercase font-bold mb-1 text-center">
                        {s.size}
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={s.stock}
                        onChange={(e) => {
                          const val = Math.max(
                            0,
                            parseInt(e.target.value || "0", 10)
                          );
                          setForm((prev) => ({
                            ...prev,
                            sizes: prev.sizes.map((item, i) =>
                              i === idx ? { ...item, stock: val } : item
                            ),
                          }));
                        }}
                        className="w-full bg-[#0A0A0A] border border-[#333333] p-2 text-center font-mono text-[#F5F3EE] focus:outline-none focus:border-[#39FF14]"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* IMAGE UPLOAD SUITE (FRONT & BACK) */}
              <div className="pt-2">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] uppercase tracking-wider font-bold text-[#F5F3EE] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#39FF14]" />
                    Product Imagery & Assets
                  </span>
                  <span className="text-[10px] text-[#888888]">
                    Upload image files (JPG, PNG, WebP) or paste URLs
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* FRONT VIEW IMAGE UPLOAD */}
                  <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const file = e.dataTransfer.files?.[0];
                      if (file) handleFileUpload(file, "front");
                    }}
                    className="bg-[#121212] border border-[#2A2A2A] p-4 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2.5">
                        <label className="text-[11px] uppercase tracking-wider font-bold text-[#F5F3EE] flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-[#39FF14]" />
                          Front View Image *
                        </label>
                        {form.frontImage && (
                          <button
                            type="button"
                            onClick={() =>
                              setForm({ ...form, frontImage: "" })
                            }
                            className="text-[10px] text-rose-400 hover:text-rose-300 cursor-pointer"
                          >
                            Clear
                          </button>
                        )}
                      </div>

                      <div className="flex gap-3 mb-3 items-center">
                        {isValidImageSrc(form.frontImage) ? (
                          <div className="relative w-16 h-20 bg-[#0A0A0A] border border-[#333333] shrink-0 overflow-hidden">
                            <Image
                              src={form.frontImage}
                              alt="Front view preview"
                              fill
                              sizes="64px"
                              className="object-cover object-top"
                            />
                          </div>
                        ) : (
                          <div className="w-16 h-20 bg-[#0A0A0A] border border-dashed border-[#444444] flex items-center justify-center shrink-0 text-[#666666]">
                            <ImageIcon className="w-5 h-5" />
                          </div>
                        )}

                        <div className="flex-1 space-y-1.5">
                          <button
                            type="button"
                            onClick={() => frontInputRef.current?.click()}
                            disabled={isUploadingFront}
                            className="w-full flex items-center justify-center gap-2 bg-[#222222] hover:bg-[#2C2C2C] border border-[#444444] hover:border-[#39FF14] text-[#F5F3EE] px-3 py-2 text-[11px] font-bold uppercase tracking-wider cursor-pointer transition-all shadow-sm"
                          >
                            {isUploadingFront ? (
                              <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#39FF14]" />
                                <span className="text-[#39FF14]">
                                  Uploading...
                                </span>
                              </>
                            ) : (
                              <>
                                <Upload className="w-3.5 h-3.5 text-[#39FF14]" />
                                <span>Upload Front</span>
                              </>
                            )}
                          </button>
                          <input
                            ref={frontInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              e.target.value = "";
                              if (file) handleFileUpload(file, "front");
                            }}
                          />
                          <p className="text-[10px] text-[#777777]">
                            Click or drag & drop image
                          </p>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] text-[#777777] uppercase tracking-wider mb-1">
                          Image URL / Path
                        </label>
                        <input
                          type="text"
                          value={form.frontImage}
                          onChange={(e) =>
                            setForm({ ...form, frontImage: e.target.value })
                          }
                          placeholder="/images/products/... or https://..."
                          className="w-full bg-[#0A0A0A] border border-[#2D2D2D] p-2 text-[#CCCCCC] font-mono text-[10px] focus:outline-none focus:border-[#39FF14]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* BACK VIEW IMAGE UPLOAD */}
                  <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const file = e.dataTransfer.files?.[0];
                      if (file) handleFileUpload(file, "back");
                    }}
                    className="bg-[#121212] border border-[#2A2A2A] p-4 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2.5">
                        <label className="text-[11px] uppercase tracking-wider font-bold text-[#F5F3EE] flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-[#777777]" />
                          Back View Image
                        </label>
                        {form.backImage && (
                          <button
                            type="button"
                            onClick={() => setForm({ ...form, backImage: "" })}
                            className="text-[10px] text-rose-400 hover:text-rose-300 cursor-pointer"
                          >
                            Clear
                          </button>
                        )}
                      </div>

                      <div className="flex gap-3 mb-3 items-center">
                        {isValidImageSrc(form.backImage) ? (
                          <div className="relative w-16 h-20 bg-[#0A0A0A] border border-[#333333] shrink-0 overflow-hidden">
                            <Image
                              src={form.backImage}
                              alt="Back view preview"
                              fill
                              sizes="64px"
                              className="object-cover object-top"
                            />
                          </div>
                        ) : (
                          <div className="w-16 h-20 bg-[#0A0A0A] border border-dashed border-[#444444] flex items-center justify-center shrink-0 text-[#666666]">
                            <ImageIcon className="w-5 h-5" />
                          </div>
                        )}

                        <div className="flex-1 space-y-1.5">
                          <button
                            type="button"
                            onClick={() => backInputRef.current?.click()}
                            disabled={isUploadingBack}
                            className="w-full flex items-center justify-center gap-2 bg-[#222222] hover:bg-[#2C2C2C] border border-[#444444] hover:border-[#39FF14] text-[#F5F3EE] px-3 py-2 text-[11px] font-bold uppercase tracking-wider cursor-pointer transition-all shadow-sm"
                          >
                            {isUploadingBack ? (
                              <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#39FF14]" />
                                <span className="text-[#39FF14]">
                                  Uploading...
                                </span>
                              </>
                            ) : (
                              <>
                                <Upload className="w-3.5 h-3.5 text-[#39FF14]" />
                                <span>Upload Back</span>
                              </>
                            )}
                          </button>
                          <input
                            ref={backInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              e.target.value = "";
                              if (file) handleFileUpload(file, "back");
                            }}
                          />
                          <p className="text-[10px] text-[#777777]">
                            Click or drag & drop image
                          </p>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] text-[#777777] uppercase tracking-wider mb-1">
                          Image URL / Path
                        </label>
                        <input
                          type="text"
                          value={form.backImage}
                          onChange={(e) =>
                            setForm({ ...form, backImage: e.target.value })
                          }
                          placeholder="/images/products/... or https://..."
                          className="w-full bg-[#0A0A0A] border border-[#2D2D2D] p-2 text-[#CCCCCC] font-mono text-[10px] focus:outline-none focus:border-[#39FF14]"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Visibility Toggles */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <label className="flex items-center gap-2 bg-[#121212] border border-[#2A2A2A] p-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) =>
                      setForm({ ...form, isPublished: e.target.checked })
                    }
                    className="accent-[#39FF14] cursor-pointer"
                  />
                  <span className="text-xs text-[#CCCCCC]">
                    Publish on Storefront
                  </span>
                </label>

                <label className="flex items-center gap-2 bg-[#121212] border border-[#2A2A2A] p-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.inShowroom}
                    onChange={(e) =>
                      setForm({ ...form, inShowroom: e.target.checked })
                    }
                    className="accent-[#39FF14] cursor-pointer"
                  />
                  <span className="text-xs text-[#CCCCCC]">
                    Homepage Showroom
                  </span>
                </label>

                <label className="flex items-center gap-2 bg-[#121212] border border-[#2A2A2A] p-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) =>
                      setForm({ ...form, isFeatured: e.target.checked })
                    }
                    className="accent-[#39FF14] cursor-pointer"
                  />
                  <span className="text-xs text-[#CCCCCC]">
                    Featured Silhouette
                  </span>
                </label>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-[#333333]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs uppercase tracking-wider text-[#888888] hover:text-[#F5F3EE] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || isUploadingFront || isUploadingBack}
                  className="bg-[#39FF14] text-[#111111] px-6 py-2.5 text-xs font-bold uppercase tracking-wider hover:bg-[#32e012] cursor-pointer transition-colors shadow-lg shadow-[#39FF14]/15 disabled:opacity-50"
                >
                  {isSubmitting
                    ? "SAVING..."
                    : editingProductId
                    ? "UPDATE SILHOUETTE"
                    : "CREATE SILHOUETTE"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
