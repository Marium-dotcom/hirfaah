"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { getCategories } from "@/lib/api/categories";
import { createProduct } from "@/lib/api/products";
import ProductImageUploader from "@/components/shared/ProductImageUploader";

const slugify = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

const emptyForm = {
  name: "",
  nameAr: "",
  slug: "",
  shortDescription: "",
  shortDescriptionAr: "",
  description: "",
  descriptionAr: "",
  category: "",
  price: "",
  compareAtPrice: "",
  stock: "",
  sku: "",
  brand: "",
  tags: "",
};

const inputClass =
  "w-full border border-border px-4 py-3 text-sm text-text outline-none placeholder:text-muted focus:border-primary";

const labelClass = "mb-2 block text-sm font-medium text-text";

export default function ProductForm() {
  const router = useRouter();
  const t = useTranslations("sellerProductForm");
  const [formData, setFormData] = useState(emptyForm);
  const [images, setImages] = useState([]);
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
        setError(err.message || t("errors.loadCategoriesFailed"));
      } finally {
        setCategoriesLoading(false);
      }
    };

    fetchCategories();
  }, [t]);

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

    if (images.length === 0) {
      setError(t("errors.imageRequired"));
      setLoading(false);
      return;
    }

    try {
      const payload = {
        name: formData.name.trim(),
        nameAr: formData.nameAr.trim(),
        slug: formData.slug.trim().toLowerCase(),
        shortDescription: formData.shortDescription.trim(),
        shortDescriptionAr: formData.shortDescriptionAr.trim(),
        description: formData.description.trim(),
        descriptionAr: formData.descriptionAr.trim(),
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
        images,
      };

      await createProduct(payload);

      setMessage(t("success.created"));
      router.push("/seller/products");
    } catch (err) {
      setError(err.message || t("errors.somethingWrong"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-4xl border border-border bg-white p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-text">{t("add.title")}</h2>
        <p className="mt-2 text-sm text-muted">{t("add.subtitle")}</p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="md:col-span-1">
          <label className={labelClass}>{t("fields.name")}</label>
          <input
            name="name"
            value={formData.name}
            onChange={handleChange}
            onBlur={handleNameBlur}
            placeholder={t("fields.namePlaceholder")}
            required
            className={inputClass}
          />
        </div>

        <div className="md:col-span-1">
          <label className={labelClass}>
            {t("fields.nameAr")}{" "}
            <span className="text-xs text-muted">{t("fields.optional")}</span>
          </label>
          <input
            name="nameAr"
            dir="rtl"
            value={formData.nameAr}
            onChange={handleChange}
            placeholder={t("fields.nameArPlaceholder")}
            className={inputClass}
          />
        </div>

        <div className="md:col-span-1">
          <label className={labelClass}>{t("fields.slug")}</label>
          <input
            name="slug"
            value={formData.slug}
            onChange={handleChange}
            placeholder={t("fields.slugPlaceholder")}
            required
            className={inputClass}
          />
        </div>

        <div className="md:col-span-1">
          <label className={labelClass}>
            {t("fields.shortDescriptionAr")}{" "}
            <span className="text-xs text-muted">{t("fields.optional")}</span>
          </label>
          <input
            name="shortDescriptionAr"
            dir="rtl"
            value={formData.shortDescriptionAr}
            onChange={handleChange}
            placeholder={t("fields.shortDescriptionArPlaceholder")}
            className={inputClass}
          />
        </div>

        <div className="md:col-span-1">
          <label className={labelClass}>{t("fields.shortDescription")}</label>
          <input
            name="shortDescription"
            value={formData.shortDescription}
            onChange={handleChange}
            placeholder={t("fields.shortDescriptionPlaceholder")}
            className={inputClass}
          />
        </div>

        <div className="md:col-span-1">
          <label className={labelClass}>
            {t("fields.descriptionAr")}{" "}
            <span className="text-xs text-muted">{t("fields.optional")}</span>
          </label>
          <textarea
            name="descriptionAr"
            dir="rtl"
            value={formData.descriptionAr}
            onChange={handleChange}
            placeholder={t("fields.descriptionArPlaceholder")}
            rows={5}
            className={inputClass}
          />
        </div>

        <div className="md:col-span-1">
          <label className={labelClass}>{t("fields.description")}</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder={t("fields.descriptionPlaceholder")}
            required
            rows={5}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>{t("fields.category")}</label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            required
            className={`${inputClass} bg-white`}
          >
            <option value="">
              {categoriesLoading
                ? t("fields.categoryLoading")
                : t("fields.categorySelect")}
            </option>
            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelClass}>{t("fields.brand")}</label>
          <input
            name="brand"
            value={formData.brand}
            onChange={handleChange}
            placeholder={t("fields.brandPlaceholder")}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>{t("fields.price")}</label>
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
          <label className={labelClass}>{t("fields.compareAtPrice")}</label>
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
          <label className={labelClass}>{t("fields.stock")}</label>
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
          <label className={labelClass}>{t("fields.sku")}</label>
          <input
            name="sku"
            value={formData.sku}
            onChange={handleChange}
            placeholder={t("fields.skuPlaceholder")}
            className={inputClass}
          />
        </div>

        <div className="md:col-span-2">
          <label className={labelClass}>{t("fields.tags")}</label>
          <input
            name="tags"
            value={formData.tags}
            onChange={handleChange}
            placeholder={t("fields.tagsPlaceholder")}
            className={inputClass}
          />
        </div>

        <div className="md:col-span-2">
          <label className={labelClass}>{t("fields.images")}</label>
          <ProductImageUploader images={images} onChange={setImages} />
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
            {loading ? t("add.submitting") : t("add.submit")}
          </button>
        </div>
      </form>
    </div>
  );
}
