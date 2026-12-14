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
} from "lucide-react";

interface ProductRow {
  id: string;
  name: string;
  slug: string;
  headline?: string | null;
  description?: string | null;
  fabricCare?: string | null;
  basePrice: number;
  salePrice?: number | null;
  isPublished: boolean;
  inShowroom: boolean;
  images: { url: string; isFront: boolean; isBack: boolean }[];
  variants: { id: string; size: string; stock: number }[];
  category?: { id: string; name: string; slug: string } | null;
}

const initialFormState = {
  name: "",
  slug: "",
  headline: "",
  description: "",
  fabricCare: "",
  basePrice: "",
  salePrice: "",
  categoryId: "",
  frontImage: "/images/products/lilac-chanderi-front.jpg",
  backImage: "/images/products/lilac-chanderi-back.jpg",
  color: "Atelier Rose",
  inShowroom: true,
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

async function prepareImageForUpload(file: File): Promise<File> {
  // Keep small files and animated GIFs untouched
  if (file.size <= 800 * 1024 || file.type === "image/gif") {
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

    const maxDim = 1600;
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
      canvas.toBlob(resolve, "image/jpeg", 0.85)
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
  const [categories, setCategories] = useState<
    { id: string; name: string; slug: string }[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  // Upload states
  const [isUploadingFront, setIsUploadingFront] = useState(false);
  const [isUploadingBack, setIsUploadingBack] = useState(false);
  const [uploadSuccessMessage, setUploadSuccessMessage] = useState<string | null>(null);

  const frontInputRef = useRef<HTMLInputElement>(null);
  const backInputRef = useRef<HTMLInputElement>(null);

  // New / Edit product form state
  const [form, setForm] = useState(initialFormState);

  const loadData = async () => {
    try {
      const [resProd, resCat] = await Promise.all([
        fetch("/api/products"),
        fetch("/api/categories"),
      ]);
      const dataProd = await resProd.json();
      const dataCat = await resCat.json();
      if (dataProd.success) {
        setProducts(dataProd.products);
      }
      if (dataCat.success) {
        setCategories(dataCat.categories);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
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
        setUploadSuccessMessage(
          `${type === "front" ? "Front" : "Back"} silhouette uploaded!`
        );
        setTimeout(() => setUploadSuccessMessage(null), 3000);
      } else {
        alert(data?.error || `Image upload failed (${res.status}). Please try again.`);
      }
    } catch (err) {
      console.error("Upload error:", err);
      alert("Error uploading image file. Please check server connection.");
    } finally {
      if (type === "front") setIsUploadingFront(false);
      else setIsUploadingBack(false);
    }
  };

  const handleEditClick = (p: ProductRow) => {
    setEditingProductId(p.id);
    const front =
      p.images.find((img) => img.isFront)?.url || p.images[0]?.url || "";
    const back =
      p.images.find((img) => img.isBack)?.url || p.images[1]?.url || "";

    setForm({
      name: p.name,
      slug: p.slug,
      headline: p.headline || "",
      description: p.description || "",
      fabricCare: p.fabricCare || "",
      basePrice: p.basePrice.toString(),
      salePrice: p.salePrice ? p.salePrice.toString() : "",
      categoryId: p.category?.id || (p as any).categoryId || "",
      frontImage: front,
      backImage: back,
      color: "Atelier Silk",
      inShowroom: p.inShowroom,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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

      if (res.ok) {
        setIsModalOpen(false);
        setEditingProductId(null);
        setForm(initialFormState);
        loadData();
      } else {
        const errData = await res.json().catch(() => null);
        alert(errData?.error || "Failed to save silhouette.");
      }
    } catch (e) {
      console.error(e);
      alert("Error saving silhouette to database.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (
      !confirm(`Are you sure you wish to archive "${name}" from the catalogue?`)
    ) {
      return;
    }

    try {
      await fetch(`/api/products/${id}`, { method: "DELETE" });
      loadData();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-8">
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
            Add, update, and manage pricing, inventory, and photos for all AMBICA couture pieces.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingProductId(null);
            setForm(initialFormState);
            setIsModalOpen(true);
          }}
          className="bg-[#39FF14] text-[#111111] px-5 py-2.5 text-xs tracking-wider uppercase font-bold hover:bg-[#32e012] transition-colors flex items-center gap-2 self-start sm:self-auto cursor-pointer shadow-lg shadow-[#39FF14]/10"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>ADD NEW SILHOUETTE</span>
        </button>
      </div>

      {/* Table */}
      <div className="bg-[#1A1A1A] border border-[#2A2A2A] overflow-hidden">
        <div className="overflow-x-auto text-xs">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-[#2A2A2A] text-[#888888] text-[10px] tracking-wider uppercase bg-[#141414]">
                <th className="py-3 px-4">Preview</th>
                <th className="py-3 px-4">Silhouette Name</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Price (INR)</th>
                <th className="py-3 px-4">Total Stock</th>
                <th className="py-3 px-4">Showroom</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#242424]">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#777777]">
                    Loading products...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#777777]">
                    No products found in database.
                  </td>
                </tr>
              ) : (
                products.map((p) => {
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
                        {frontImg && (
                          <div className="relative w-12 h-16 bg-[#111111] border border-[#333333] overflow-hidden">
                            <Image
                              src={frontImg}
                              alt={p.name}
                              fill
                              sizes="48px"
                              className="object-cover object-top"
                            />
                          </div>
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
                          slug: {p.slug}
                        </p>
                      </td>
                      <td className="py-3 px-4 text-[#AAAAAA]">
                        {p.category?.name || "Boutique"}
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
                            totalStock <= 10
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
                        {p.inShowroom ? (
                          <span className="inline-block bg-[#111111] text-[#39FF14] text-[9px] font-bold px-2 py-0.5 border border-[#39FF14]/50 uppercase">
                            HOMEPAGE
                          </span>
                        ) : (
                          <span className="text-[#666666] text-[10px] uppercase">
                            Catalogue Only
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right space-x-3">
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
                          onClick={() => handleDelete(p.id, p.name)}
                          className="text-rose-400 hover:text-rose-300 cursor-pointer"
                          title="Archive product"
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

      {/* Silhouette Creation & Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#1A1A1A] border border-[#333333] max-w-2xl w-full p-6 sm:p-8 max-h-[92vh] overflow-y-auto shadow-2xl relative text-xs">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-6 right-6 text-lg text-[#888888] hover:text-[#F5F3EE] cursor-pointer"
            >
              ✕
            </button>

            <span className="text-[10px] tracking-widest uppercase text-[#39FF14] font-bold block mb-1">
              ATELIER ARCHIVE
            </span>
            <h2 className="font-serif text-2xl text-[#F5F3EE] mb-6">
              {editingProductId
                ? "Edit Silhouette & Imagery"
                : "Create New Silhouette"}
            </h2>

            {uploadSuccessMessage && (
              <div className="mb-4 bg-[#39FF14]/10 border border-[#39FF14] p-3 text-[#39FF14] text-xs flex items-center gap-2">
                <Check className="w-4 h-4" />
                <span>{uploadSuccessMessage}</span>
              </div>
            )}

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
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Saffron Chanderi Silk Kurta Set"
                    className="w-full bg-[#111111] border border-[#333333] p-3 text-[#F5F3EE] focus:outline-none focus:border-[#39FF14]"
                  />
                </div>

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
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#888888] mb-1">
                    Base Price (INR) *
                  </label>
                  <input
                    type="number"
                    required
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

              {/* IMAGE UPLOAD SUITE (FRONT & BACK) */}
              <div className="pt-2">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] uppercase tracking-wider font-bold text-[#F5F3EE] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#39FF14]" />
                    Product Imagery & Assets
                  </span>
                  <span className="text-[10px] text-[#888888]">
                    Upload direct image files or enter custom URLs
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* FRONT VIEW IMAGE UPLOAD */}
                  <div className="bg-[#121212] border border-[#2A2A2A] p-4 flex flex-col justify-between rounded-none">
                    <div>
                      <div className="flex items-center justify-between mb-2.5">
                        <label className="text-[11px] uppercase tracking-wider font-bold text-[#F5F3EE] flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-[#39FF14]" />
                          Front View Image
                        </label>
                        <span className="text-[9px] uppercase tracking-wider text-[#888888]">
                          Primary Look
                        </span>
                      </div>

                      {/* Preview & Direct Upload Area */}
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
                                <span>Upload Image</span>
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
                            Click button to choose from computer
                          </p>
                        </div>
                      </div>

                      {/* URL input */}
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
                          placeholder="/images/products/..."
                          className="w-full bg-[#0A0A0A] border border-[#2D2D2D] p-2 text-[#CCCCCC] font-mono text-[10px] focus:outline-none focus:border-[#39FF14]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* BACK VIEW IMAGE UPLOAD */}
                  <div className="bg-[#121212] border border-[#2A2A2A] p-4 flex flex-col justify-between rounded-none">
                    <div>
                      <div className="flex items-center justify-between mb-2.5">
                        <label className="text-[11px] uppercase tracking-wider font-bold text-[#F5F3EE] flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-[#777777]" />
                          Back View Image
                        </label>
                        <span className="text-[9px] uppercase tracking-wider text-[#888888]">
                          Reverse Angle
                        </span>
                      </div>

                      {/* Preview & Direct Upload Area */}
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
                                <span>Upload Image</span>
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
                            Click button to choose from computer
                          </p>
                        </div>
                      </div>

                      {/* URL input */}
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
                          placeholder="/images/products/..."
                          className="w-full bg-[#0A0A0A] border border-[#2D2D2D] p-2 text-[#CCCCCC] font-mono text-[10px] focus:outline-none focus:border-[#39FF14]"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="showroomCheck"
                  checked={form.inShowroom}
                  onChange={(e) =>
                    setForm({ ...form, inShowroom: e.target.checked })
                  }
                  className="accent-[#39FF14] cursor-pointer"
                />
                <label
                  htmlFor="showroomCheck"
                  className="text-xs text-[#CCCCCC] cursor-pointer"
                >
                  Feature in Homepage Interactive Mannequin Showroom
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
                  disabled={isSubmitting}
                  className="bg-[#39FF14] text-[#111111] px-6 py-2.5 text-xs font-bold uppercase tracking-wider hover:bg-[#32e012] cursor-pointer transition-colors shadow-lg shadow-[#39FF14]/15"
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
