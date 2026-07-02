"use client";

import { useEffect, useState } from "react";
import { getCategories } from "@/lib/api/categories";
import { adminUpdateProduct } from "@/lib/api/products";
import ProductImageUploader from "@/components/shared/ProductImageUploader";

const slugify = (v) =>
  v.toLowerCase().trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

const inputClass =
  "w-full border border-border px-3 py-2.5 text-sm text-text outline-none placeholder:text-muted focus:border-primary bg-white";
const labelClass = "mb-1.5 block text-xs font-medium text-muted uppercase tracking-wide";

export default function AdminEditProductModal({ product, onClose, onSaved }) {
  const [formData, setFormData] = useState({
    name: product.name ?? "",
    nameAr: product.nameAr ?? "",
    slug: product.slug ?? "",
    shortDescription: product.shortDescription ?? "",
    shortDescriptionAr: product.shortDescriptionAr ?? "",
    description: product.description ?? "",
    descriptionAr: product.descriptionAr ?? "",
    category: product.category?._id ?? product.category ?? "",
    price: product.price ?? "",
    compareAtPrice: product.compareAtPrice ?? "",
    stock: product.stock ?? "",
    sku: product.sku ?? "",
    brand: product.brand ?? "",
    tags: (product.tags ?? []).join(", "),
    isActive: product.isActive ?? true,
    isAccepted: product.isAccepted ?? false,
    isFeatured: product.isFeatured ?? false,
  });
  const [images, setImages] = useState(product.images ?? []);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getCategories()
      .then((data) => setCategories((data.categories || []).filter((c) => c.isActive)))
      .catch(() => {});
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const handleNameBlur = () => {
    if (!formData.slug.trim() && formData.name.trim()) {
      setFormData((prev) => ({ ...prev, slug: slugify(prev.name) }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (images.length === 0) { setError("At least one image is required."); return; }
    setLoading(true);
    setError("");
    try {
      const data = await adminUpdateProduct(product._id, {
        name: formData.name.trim(),
        nameAr: formData.nameAr.trim(),
        slug: formData.slug.trim().toLowerCase(),
        shortDescription: formData.shortDescription.trim(),
        shortDescriptionAr: formData.shortDescriptionAr.trim(),
        description: formData.description.trim(),
        descriptionAr: formData.descriptionAr.trim(),
        category: formData.category,
        price: Number(formData.price),
        compareAtPrice: formData.compareAtPrice ? Number(formData.compareAtPrice) : 0,
        stock: Number(formData.stock),
        sku: formData.sku.trim(),
        brand: formData.brand.trim(),
        tags: formData.tags.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean),
        images,
        isActive: formData.isActive,
        isAccepted: formData.isAccepted,
        isFeatured: formData.isFeatured,
      });
      onSaved(data.product);
    } catch (err) {
      setError(err.message || "Failed to save product");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-border bg-white">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-white px-6 py-4">
          <h3 className="font-semibold text-text">Edit product</h3>
          <button
            type="button"
            onClick={onClose}
            className="border border-border px-3 py-1.5 text-sm text-muted transition hover:border-primary hover:text-text"
          >
            Cancel
          </button>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4 p-6">
          <div>
            <label className={labelClass}>Product name</label>
            <input name="name" value={formData.name} onChange={handleChange} onBlur={handleNameBlur} required className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>
              Arabic name <span className="text-muted normal-case">(اختياري)</span>
            </label>
            <input name="nameAr" dir="rtl" value={formData.nameAr} onChange={handleChange} placeholder="اسم المنتج بالعربية" className={inputClass} />
          </div>

          <div>
            <label className={labelClass}>Slug</label>
            <input name="slug" value={formData.slug} onChange={handleChange} required className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>
              Arabic short desc <span className="text-muted normal-case">(اختياري)</span>
            </label>
            <input name="shortDescriptionAr" dir="rtl" value={formData.shortDescriptionAr} onChange={handleChange} placeholder="وصف قصير بالعربية" className={inputClass} />
          </div>

          <div>
            <label className={labelClass}>Short description</label>
            <input name="shortDescription" value={formData.shortDescription} onChange={handleChange} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>
              Arabic description <span className="text-muted normal-case">(اختياري)</span>
            </label>
            <textarea name="descriptionAr" dir="rtl" value={formData.descriptionAr} onChange={handleChange} placeholder="وصف المنتج بالعربية" rows={4} className={inputClass} />
          </div>

          <div>
            <label className={labelClass}>Description</label>
            <textarea name="description" value={formData.description} onChange={handleChange} required rows={4} className={inputClass} />
          </div>

          <div>
            <label className={labelClass}>Category</label>
            <select name="category" value={formData.category} onChange={handleChange} required className={inputClass}>
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Brand</label>
            <input name="brand" value={formData.brand} onChange={handleChange} className={inputClass} />
          </div>

          <div>
            <label className={labelClass}>Price (EGP)</label>
            <input name="price" type="number" min="0" value={formData.price} onChange={handleChange} required className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Compare at price</label>
            <input name="compareAtPrice" type="number" min="0" value={formData.compareAtPrice} onChange={handleChange} className={inputClass} />
          </div>

          <div>
            <label className={labelClass}>Stock</label>
            <input name="stock" type="number" min="0" value={formData.stock} onChange={handleChange} required className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>SKU</label>
            <input name="sku" value={formData.sku} onChange={handleChange} className={inputClass} />
          </div>

          <div className="col-span-2">
            <label className={labelClass}>Tags (comma-separated)</label>
            <input name="tags" value={formData.tags} onChange={handleChange} placeholder="pottery, handmade" className={inputClass} />
          </div>

          <div className="col-span-2">
            <label className={labelClass}>Images</label>
            <ProductImageUploader images={images} onChange={setImages} />
          </div>

          {/* Status toggles — admin-only */}
          <div className="col-span-2 grid grid-cols-3 gap-3 border border-border p-4">
            {[
              { name: "isActive", label: "Active" },
              { name: "isAccepted", label: "Accepted" },
              { name: "isFeatured", label: "Featured" },
            ].map(({ name, label }) => (
              <label key={name} className="flex cursor-pointer items-center gap-2 text-sm text-text">
                <input
                  type="checkbox"
                  name={name}
                  checked={formData[name]}
                  onChange={handleChange}
                  className="h-4 w-4 accent-primary"
                />
                {label}
              </label>
            ))}
          </div>

          {error && (
            <div className="col-span-2 border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full border border-primary bg-primary px-4 py-3 text-sm font-medium text-text transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
