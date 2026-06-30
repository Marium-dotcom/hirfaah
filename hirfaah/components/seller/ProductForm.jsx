"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getCategories } from "@/lib/api/categories";
import { createProduct } from "@/lib/api/products";

const slugify = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

const emptyForm = {
  name: "",
  slug: "",
  shortDescription: "",
  description: "",
  category: "",
  price: "",
  compareAtPrice: "",
  stock: "",
  sku: "",
  brand: "",
  tags: "",
  imageUrl: "",
  imagePublicId: "",
  isActive: true,
};

const inputClass =
  "w-full border border-border px-4 py-3 text-sm text-text outline-none placeholder:text-muted focus:border-primary";

const labelClass = "mb-2 block text-sm font-medium text-text";

export default function ProductForm() {
  const router = useRouter();
  const [formData, setFormData] = useState(emptyForm);
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await getCategories();

        const activeCategories = (data.categories || []).filter(
          (category) => category.isActive
        );

        setCategories(activeCategories);
      } catch (err) {
        setError(err.message || "Failed to load categories");
      } finally {
        setCategoriesLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleNameBlur = () => {
    if (!formData.slug.trim() && formData.name.trim()) {
      setFormData((prev) => ({
        ...prev,
        slug: slugify(prev.name),
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const payload = {
        name: formData.name.trim(),
        slug: formData.slug.trim().toLowerCase(),
        shortDescription: formData.shortDescription.trim(),
        description: formData.description.trim(),
        category: formData.category,
        price: Number(formData.price),
        compareAtPrice: formData.compareAtPrice
          ? Number(formData.compareAtPrice)
          : 0,
        stock: Number(formData.stock),
        sku: formData.sku.trim(),
        brand: formData.brand.trim(),
        tags: formData.tags
          .split(",")
          .map((tag) => tag.trim().toLowerCase())
          .filter(Boolean),
        images: formData.imageUrl.trim()
          ? [
              {
                url: formData.imageUrl.trim(),
                public_id: formData.imagePublicId.trim(),
              },
            ]
          : [],
        isActive: formData.isActive,
      };

      await createProduct(payload);

      setMessage("Product created successfully. It will appear once an admin accepts it.");
      router.push("/seller/products");
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-4xl border border-border bg-white p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-text">Add product</h2>
        <p className="mt-2 text-sm text-muted">
          New products are reviewed by our team before they go live.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="md:col-span-1">
          <label className={labelClass}>Product name</label>
          <input
            name="name"
            value={formData.name}
            onChange={handleChange}
            onBlur={handleNameBlur}
            placeholder="Enter product name"
            required
            className={inputClass}
          />
        </div>

        <div className="md:col-span-1">
          <label className={labelClass}>Slug</label>
          <input
            name="slug"
            value={formData.slug}
            onChange={handleChange}
            placeholder="Enter product slug"
            required
            className={inputClass}
          />
        </div>

        <div className="md:col-span-2">
          <label className={labelClass}>Short description</label>
          <input
            name="shortDescription"
            value={formData.shortDescription}
            onChange={handleChange}
            placeholder="Short summary"
            className={inputClass}
          />
        </div>

        <div className="md:col-span-2">
          <label className={labelClass}>Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Enter full product description"
            required
            rows={5}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Category</label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            required
            className={`${inputClass} bg-white`}
          >
            <option value="">
              {categoriesLoading ? "Loading categories..." : "Select category"}
            </option>
            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelClass}>Brand</label>
          <input
            name="brand"
            value={formData.brand}
            onChange={handleChange}
            placeholder="Enter brand"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Price</label>
          <input
            name="price"
            type="number"
            min="0"
            value={formData.price}
            onChange={handleChange}
            placeholder="0"
            required
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Compare at price</label>
          <input
            name="compareAtPrice"
            type="number"
            min="0"
            value={formData.compareAtPrice}
            onChange={handleChange}
            placeholder="0"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Stock</label>
          <input
            name="stock"
            type="number"
            min="0"
            value={formData.stock}
            onChange={handleChange}
            placeholder="0"
            required
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>SKU</label>
          <input
            name="sku"
            value={formData.sku}
            onChange={handleChange}
            placeholder="SKU code"
            className={inputClass}
          />
        </div>

        <div className="md:col-span-2">
          <label className={labelClass}>Tags</label>
          <input
            name="tags"
            value={formData.tags}
            onChange={handleChange}
            placeholder="pottery, handmade, ceramic"
            className={inputClass}
          />
        </div>

        <div className="md:col-span-1">
          <label className={labelClass}>Image URL</label>
          <input
            name="imageUrl"
            value={formData.imageUrl}
            onChange={handleChange}
            placeholder="https://example.com/image.jpg"
            required
            className={inputClass}
          />
        </div>

        <div className="md:col-span-1">
          <label className={labelClass}>Image public ID</label>
          <input
            name="imagePublicId"
            value={formData.imagePublicId}
            onChange={handleChange}
            placeholder="products/image-1"
            className={inputClass}
          />
        </div>

        <div className="md:col-span-2">
          <label className="flex items-center gap-3 border border-border px-4 py-3 text-sm text-text">
            <input
              name="isActive"
              type="checkbox"
              checked={formData.isActive}
              onChange={handleChange}
              className="h-4 w-4 accent-primary"
            />
            <span>Active product</span>
          </label>
        </div>

        {message && (
          <div className="md:col-span-2 border border-primary bg-primary/10 px-4 py-3 text-sm text-text">
            {message}
          </div>
        )}

        {error && (
          <div className="md:col-span-2 border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="md:col-span-2">
          <button
            type="submit"
            disabled={loading}
            className="w-full border border-primary bg-primary px-4 py-3 text-sm font-medium text-text transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? "Creating product..." : "Create product"}
          </button>
        </div>
      </form>
    </div>
  );
}
