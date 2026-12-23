"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { FiFileText, FiImage, FiInfo, FiSliders, FiTag } from "react-icons/fi";
import { getCategories } from "@/lib/api/categories";
import { createProduct, updateMyProduct } from "@/lib/api/products";
import ProductImageUploader from "@/components/shared/ProductImageUploader";
import CategorySelect from "@/components/seller/CategorySelect";
import ProductOptionsEditor from "@/components/seller/ProductOptionsEditor";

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
  "w-full rounded-lg border border-border px-4 py-3 text-sm text-text outline-none transition placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/20";

const labelClass = "mb-2 block text-sm font-medium text-text";

const sectionTitleClass =
  "mb-4 flex items-center gap-2 text-sm font-semibold text-text";

export default function ProductForm({ product }) {
  const router = useRouter();
  const t = useTranslations("sellerProductForm");
  const isEditMode = Boolean(product);

  const [formData, setFormData] = useState(() =>
    product
      ? {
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
        }
      : emptyForm
  );
  const [images, setImages] = useState(product?.images ?? []);
  const [options, setOptions] = useState(() =>
    (product?.options ?? []).map((opt) => ({
      name: opt.name ?? "",
      nameAr: opt.nameAr ?? "",
      values: (opt.values ?? []).map((v) => ({
        value: v.value ?? "",
        valueAr: v.valueAr ?? "",
      })),
    }))
  );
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
        // Blank rows are how a seller removes an option or a value in this
        // editor, so they're dropped here rather than sent to the server.
        options: options
          .map((opt) => ({
            name: opt.name.trim(),
            nameAr: opt.nameAr.trim(),
            values: opt.values
              .map((v) => ({ value: v.value.trim(), valueAr: v.valueAr.trim() }))
              .filter((v) => v.value),
          }))
          .filter((opt) => opt.name && opt.values.length > 0),
      };

      if (isEditMode) {
        await updateMyProduct(product._id, payload);
        router.push("/seller/products");
      } else {
        await createProduct(payload);
        setMessage(t("success.created"));
        router.push("/seller/products");
      }
    } catch (err) {
      setError(err.message || t("errors.somethingWrong"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-4xl rounded-2xl border border-border bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-6 flex items-start gap-3 border-b border-border pb-6">
        <span className="mt-1 inline-block h-8 w-1.5 rounded-full bg-primary" />
        <div>
          <h2 className="text-2xl font-semibold text-text">
            {isEditMode ? t("edit.title") : t("add.title")}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {isEditMode ? t("edit.subtitle") : t("add.subtitle")}
          </p>
        </div>
      </div>

      {isEditMode && !product.isAccepted && (
        <div className="mb-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {t("edit.pendingNotice")}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        <section className="rounded-xl border border-border bg-bg/40 p-5">
          <h3 className={sectionTitleClass}>
            <FiInfo className="text-primary" size={16} />
            {t("sections.basicInfo")}
          </h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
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

            <div>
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

            <div>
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
          </div>
        </section>

        <section className="rounded-xl border border-border bg-bg/40 p-5">
          <h3 className={sectionTitleClass}>
            <FiFileText className="text-primary" size={16} />
            {t("sections.descriptions")}
          </h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className={labelClass}>{t("fields.shortDescription")}</label>
              <input
                name="shortDescription"
                value={formData.shortDescription}
                onChange={handleChange}
                placeholder={t("fields.shortDescriptionPlaceholder")}
                className={inputClass}
              />
            </div>

            <div>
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

            <div>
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
          </div>
        </section>

        <section className="rounded-xl border border-border bg-bg/40 p-5">
          <h3 className={sectionTitleClass}>
            <FiTag className="text-primary" size={16} />
            {t("sections.pricingInventory")}
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
            <CategorySelect
              categories={categories}
              loading={categoriesLoading}
              value={formData.category}
              onChange={(category) =>
                setFormData((prev) => ({ ...prev, category }))
              }
            />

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

            <div>
              <label className={labelClass}>{t("fields.tags")}</label>
              <input
                name="tags"
                value={formData.tags}
                onChange={handleChange}
                placeholder={t("fields.tagsPlaceholder")}
                className={inputClass}
              />
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-border bg-bg/40 p-5">
          <h3 className={sectionTitleClass}>
            <FiSliders className="text-primary" size={16} />
            {t("sections.options")}
          </h3>
          <ProductOptionsEditor options={options} onChange={setOptions} />
        </section>

        <section className="rounded-xl border border-border bg-bg/40 p-5">
          <h3 className={sectionTitleClass}>
            <FiImage className="text-primary" size={16} />
            {t("fields.images")}
          </h3>
          <ProductImageUploader images={images} onChange={setImages} />
        </section>

        {message && (
          <div className="rounded-lg border border-primary/40 bg-primary/10 px-4 py-3 text-sm text-text">
            {message}
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="flex gap-3">
          {isEditMode && (
            <button
              type="button"
              onClick={() => router.back()}
              className="rounded-lg border border-border px-4 py-3 text-sm font-medium text-muted transition hover:border-primary hover:text-text"
            >
              {t("edit.cancel")}
            </button>
          )}
          <button
            type="submit"
            disabled={loading}
            className="flex-1 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-text shadow-sm shadow-primary/30 transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isEditMode
              ? loading
                ? t("edit.submitting")
                : t("edit.submit")
              : loading
                ? t("add.submitting")
                : t("add.submit")}
          </button>
        </div>
      </form>
    </div>
  );
}
