"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { FiX } from "react-icons/fi";
import { updateCategory } from "@/lib/api/categories";
import { UploadButton } from "@/lib/uploadthing";

const slugify = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

const inputClass =
  "w-full border border-border bg-white px-3 py-2.5 text-sm text-text outline-none placeholder:text-muted focus:border-primary";
const labelClass =
  "mb-1.5 block text-xs font-medium uppercase tracking-wide text-muted";

export default function EditCategoryModal({ category, allCategories, onClose, onSaved }) {
  const t = useTranslations("adminDashboard.editCategory");

  const [formData, setFormData] = useState({
    name: category.name ?? "",
    nameAr: category.nameAr ?? "",
    slug: category.slug ?? "",
    descriptionAr: category.descriptionAr ?? "",
    parent: category.parent?._id ?? category.parent ?? "",
    isActive: category.isActive ?? true,
  });
  const [imageUrl, setImageUrl] = useState(category.image ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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
    setLoading(true);
    setError("");

    try {
      const data = await updateCategory(category._id, {
        name: formData.name.trim(),
        nameAr: formData.nameAr.trim(),
        slug: formData.slug.trim().toLowerCase(),
        descriptionAr: formData.descriptionAr.trim(),
        image: imageUrl || null,
        parent: formData.parent || null,
        isActive: formData.isActive,
      });
      onSaved(data.category);
    } catch (err) {
      setError(err.message || t("failedUpdate"));
    } finally {
      setLoading(false);
    }
  };

  const parentOptions = allCategories.filter(
    (c) => c._id !== category._id && !c.parent
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto border border-border bg-white">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-white px-6 py-4">
          <h3 className="font-semibold text-text">{t("title")}</h3>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center border border-border text-muted transition hover:border-primary hover:text-text"
          >
            <FiX size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {/* Name row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>{t("nameLabel")}</label>
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                onBlur={handleNameBlur}
                required
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>
                {t("nameArLabel")} <span className="normal-case text-muted">(اختياري)</span>
              </label>
              <input
                name="nameAr"
                dir="rtl"
                value={formData.nameAr}
                onChange={handleChange}
                placeholder="الاسم بالعربية"
                className={inputClass}
              />
            </div>
          </div>

          {/* Slug */}
          <div>
            <label className={labelClass}>{t("slugLabel")}</label>
            <input
              name="slug"
              value={formData.slug}
              onChange={handleChange}
              required
              className={inputClass}
            />
          </div>

          {/* Arabic description */}
          <div>
            <label className={labelClass}>
              {t("descriptionArLabel")} <span className="normal-case text-muted">(اختياري)</span>
            </label>
            <input
              name="descriptionAr"
              dir="rtl"
              value={formData.descriptionAr}
              onChange={handleChange}
              placeholder="الوصف بالعربية"
              className={inputClass}
            />
          </div>

          {/* Image */}
          <div>
            <label className={labelClass}>{t("imageLabel")}</label>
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

          {/* Parent */}
          <div>
            <label className={labelClass}>{t("parentLabel")}</label>
            <select
              name="parent"
              value={formData.parent}
              onChange={handleChange}
              className={`${inputClass} bg-white`}
            >
              <option value="">{t("noParent")}</option>
              {parentOptions.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Active toggle */}
          <label className="flex cursor-pointer items-center gap-3 border border-border bg-white px-3 py-3 text-sm text-text">
            <input
              name="isActive"
              type="checkbox"
              checked={formData.isActive}
              onChange={handleChange}
              className="h-4 w-4 accent-primary"
            />
            {t("activeLabel")}
          </label>

          {error && (
            <p className="border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full border border-primary bg-primary px-4 py-3 text-sm font-medium text-text transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? t("saving") : t("save")}
          </button>
        </form>
      </div>
    </div>
  );
}
