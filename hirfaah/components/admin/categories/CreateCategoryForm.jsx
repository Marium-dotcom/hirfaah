"use client";

import { useEffect, useState } from "react";
import { FiFolder, FiLink, FiList, FiX } from "react-icons/fi";
import { createCategory, getCategories } from "@/lib/api/categories";
import { UploadButton } from "@/lib/uploadthing";

const slugify = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

export default function CreateCategoryForm() {
  const [formData, setFormData] = useState({
    name: "",
    nameAr: "",
    slug: "",
    descriptionAr: "",
    parent: "",
    isActive: true,
  });
  const [imageUrl, setImageUrl] = useState("");

  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await getCategories();

        setCategories(data.categories || []);
      } catch (err) {
        setError(err.message || "Failed to fetch categories");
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
        nameAr: formData.nameAr.trim(),
        slug: formData.slug.trim().toLowerCase(),
        descriptionAr: formData.descriptionAr.trim(),
        image: imageUrl || null,
        parent: formData.parent || null,
        isActive: formData.isActive,
      };

      const data = await createCategory(payload);

      setMessage(data.message || "Category created successfully");
      setFormData({ name: "", nameAr: "", slug: "", descriptionAr: "", parent: "", isActive: true });
      setImageUrl("");

      setCategories((prev) => [data.category, ...prev]);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const parentOptions = categories.filter(
    (category) => category.name !== formData.name
  );

  return (
    <div className="w-full max-w-xl border border-border bg-bg p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-text">Create category</h2>
        <p className="mt-2 text-sm text-muted">
          Add a new category and optionally link it to a parent category.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="name"
            className="mb-2 block text-sm font-medium text-text"
          >
            Category name
          </label>
          <div className="flex items-center border border-border bg-white px-3 focus-within:border-primary">
            <FiFolder className="mr-2 text-muted" size={18} />
            <input
              id="name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              onBlur={handleNameBlur}
              placeholder="Enter category name"
              required
              className="w-full py-3 text-sm text-text placeholder:text-muted outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="nameAr" className="mb-2 block text-sm font-medium text-text">
            Arabic name <span className="text-xs text-muted">(اختياري)</span>
          </label>
          <div className="flex items-center border border-border bg-white px-3 focus-within:border-primary">
            <FiFolder className="mr-2 shrink-0 text-muted" size={18} />
            <input
              id="nameAr"
              name="nameAr"
              type="text"
              dir="rtl"
              value={formData.nameAr}
              onChange={handleChange}
              placeholder="اسم الفئة بالعربية"
              className="w-full py-3 text-sm text-text placeholder:text-muted outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="descriptionAr" className="mb-2 block text-sm font-medium text-text">
            Arabic description <span className="text-xs text-muted">(اختياري)</span>
          </label>
          <input
            id="descriptionAr"
            name="descriptionAr"
            type="text"
            dir="rtl"
            value={formData.descriptionAr}
            onChange={handleChange}
            placeholder="وصف الفئة بالعربية"
            className="w-full border border-border bg-white px-3 py-3 text-sm text-text placeholder:text-muted outline-none focus:border-primary"
          />
        </div>

        <div>
          <label
            htmlFor="slug"
            className="mb-2 block text-sm font-medium text-text"
          >
            Slug
          </label>
          <div className="flex items-center border border-border bg-white px-3 focus-within:border-primary">
            <FiLink className="mr-2 text-muted" size={18} />
            <input
              id="slug"
              name="slug"
              type="text"
              value={formData.slug}
              onChange={handleChange}
              placeholder="Enter category slug"
              required
              className="w-full py-3 text-sm text-text placeholder:text-muted outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-text">
            Image
          </label>
          {imageUrl ? (
            <div className="relative inline-block">
              <img
                src={imageUrl}
                alt="Category"
                className="h-24 w-24 border border-border object-cover"
              />
              <button
                type="button"
                onClick={() => setImageUrl("")}
                className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center border border-border bg-white text-xs text-muted hover:border-red-300 hover:text-red-500"
              >
                <FiX size={10} />
              </button>
            </div>
          ) : (
            <UploadButton
              endpoint="categoryImage"
              onClientUploadComplete={(res) => setImageUrl(res[0].ufsUrl)}
              onUploadError={(err) => setError(`Upload failed: ${err.message}`)}
              appearance={{
                button:
                  "border border-border bg-white px-4 py-2 text-sm text-muted hover:border-primary hover:text-primary ut-uploading:opacity-70",
                allowedContent: "text-xs text-muted",
              }}
            />
          )}
        </div>

        <div>
          <label
            htmlFor="parent"
            className="mb-2 block text-sm font-medium text-text"
          >
            Parent topic
          </label>
          <div className="flex items-center border border-border bg-white px-3 focus-within:border-primary">
            <FiList className="mr-2 text-muted" size={18} />
            <select
              id="parent"
              name="parent"
              value={formData.parent}
              onChange={handleChange}
              className="w-full bg-white py-3 text-sm text-text outline-none"
            >
              <option value="">No parent</option>
              {categoriesLoading ? (
                <option value="" disabled>
                  Loading topics...
                </option>
              ) : (
                parentOptions.map((category) => (
                  <option key={category._id} value={category._id}>
                    {category.name}
                  </option>
                ))
              )}
            </select>
          </div>
        </div>

        <label className="flex items-center gap-3 border border-border bg-white px-3 py-3 text-sm text-text">
          <input
            name="isActive"
            type="checkbox"
            checked={formData.isActive}
            onChange={handleChange}
            className="h-4 w-4 accent-primary"
          />
          <span>Active category</span>
        </label>

        {message && (
          <p className="border border-primary bg-primary/10 px-3 py-2 text-sm text-text">
            {message}
          </p>
        )}

        {error && (
          <p className="border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full border border-primary bg-primary px-4 py-3 text-sm font-medium text-text transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading ? "Creating..." : "Create category"}
        </button>
      </form>
    </div>
  );
}
