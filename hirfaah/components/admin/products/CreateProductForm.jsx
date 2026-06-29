"use client";

import { useEffect, useState } from "react";
import { getCategories } from "@/lib/api/categories";
import { createProduct } from "@/lib/api/products";

const slugify = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

export default function CreateProductForm() {
  const [formData, setFormData] = useState({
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
  });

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

  const resetForm = () => {
    setFormData({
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
    });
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

      const data = await createProduct(payload);

      setMessage(data.message || "Product created successfully");
      resetForm();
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
          Create a new product for your store.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="md:col-span-1">
          <label className="mb-2 block text-sm font-medium text-text">
            Product name
          </label>
          <input
            name="name"
            value={formData.name}
            onChange={handleChange}
            onBlur={handleNameBlur}
            placeholder="Enter product name"
            required
            className="w-full border border-border px-4 py-3 text-sm text-text outline-none placeholder:text-muted focus:border-primary"
          />
        </div>

        <div className="md:col-span-1">
          <label className="mb-2 block text-sm font-medium text-text">
            Slug
          </label>
          <input
            name="slug"
            value={formData.slug}
            onChange={handleChange}
            placeholder="Enter product slug"
            required
            className="w-full border border-border px-4 py-3 text-sm text-text outline-none placeholder:text-muted focus:border-primary"
          />
        </div>

        <div className="md:col-span-2">
          <label className="mb-2 block text-sm font-medium text-text">
            Short description
          </label>
          <input
            name="shortDescription"
            value={formData.shortDescription}
            onChange={handleChange}
            placeholder="Short summary"
            className="w-full border border-border px-4 py-3 text-sm text-text outline-none placeholder:text-muted focus:border-primary"
          />
        </div>

        <div className="md:col-span-2">
          <label className="mb-2 block text-sm font-medium text-text">
            Description
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Enter full product description"
            required
            rows={5}
            className="w-full border border-border px-4 py-3 text-sm text-text outline-none placeholder:text-muted focus:border-primary"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-text">
            Category
          </label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            required
            className="w-full border border-border bg-white px-4 py-3 text-sm text-text outline-none focus:border-primary"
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
          <label className="mb-2 block text-sm font-medium text-text">
            Brand
          </label>
          <input
            name="brand"
            value={formData.brand}
            onChange={handleChange}
            placeholder="Enter brand"
            className="w-full border border-border px-4 py-3 text-sm text-text outline-none placeholder:text-muted focus:border-primary"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-text">
            Price
          </label>
          <input
            name="price"
            type="number"
            min="0"
            value={formData.price}
            onChange={handleChange}
            placeholder="0"
            required
            className="w-full border border-border px-4 py-3 text-sm text-text outline-none placeholder:text-muted focus:border-primary"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-text">
            Compare at price
          </label>
          <input
            name="compareAtPrice"
            type="number"
            min="0"
            value={formData.compareAtPrice}
            onChange={handleChange}
            placeholder="0"
            className="w-full border border-border px-4 py-3 text-sm text-text outline-none placeholder:text-muted focus:border-primary"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-text">
            Stock
          </label>
          <input
            name="stock"
            type="number"
            min="0"
            value={formData.stock}
            onChange={handleChange}
            placeholder="0"
            required
            className="w-full border border-border px-4 py-3 text-sm text-text outline-none placeholder:text-muted focus:border-primary"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-text">
            SKU
          </label>
          <input
            name="sku"
            value={formData.sku}
            onChange={handleChange}
            placeholder="SKU code"
            className="w-full border border-border px-4 py-3 text-sm text-text outline-none placeholder:text-muted focus:border-primary"
          />
        </div>

        <div className="md:col-span-2">
          <label className="mb-2 block text-sm font-medium text-text">
            Tags
          </label>
          <input
            name="tags"
            value={formData.tags}
            onChange={handleChange}
            placeholder="iphone, case, accessories"
            className="w-full border border-border px-4 py-3 text-sm text-text outline-none placeholder:text-muted focus:border-primary"
          />
        </div>

        <div className="md:col-span-1">
          <label className="mb-2 block text-sm font-medium text-text">
            Image URL
          </label>
          <input
            name="imageUrl"
            value={formData.imageUrl}
            onChange={handleChange}
            placeholder="https://example.com/image.jpg"
            className="w-full border border-border px-4 py-3 text-sm text-text outline-none placeholder:text-muted focus:border-primary"
          />
        </div>

        <div className="md:col-span-1">
          <label className="mb-2 block text-sm font-medium text-text">
            Image public ID
          </label>
          <input
            name="imagePublicId"
            value={formData.imagePublicId}
            onChange={handleChange}
            placeholder="products/image-1"
            className="w-full border border-border px-4 py-3 text-sm text-text outline-none placeholder:text-muted focus:border-primary"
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
            className="w-full bg-primary px-4 py-3 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? "Creating product..." : "Create product"}
          </button>
        </div>
      </form>
    </div>
  );
}
