"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { getStoreById, updateStore } from "@/lib/api/stores";

const emptyForm = {
  name: "",
  nameAr: "",
  slug: "",
  description: "",
  descriptionAr: "",
  contactEmail: "",
  contactPhone: "",
  address: {
    country: "",
    city: "",
    area: "",
    street: "",
    building: "",
    postalCode: "",
  },
  socialLinks: {
    facebook: "",
    instagram: "",
    twitter: "",
    website: "",
  },
  policies: {
    returnPolicy: "",
    shippingPolicy: "",
    warrantyPolicy: "",
  },
  logo: { url: "" },
  banner: { url: "" },
  status: "pending",
  isActive: true,
  isFeatured: false,
};

export default function EditStoreForm({ storeId }) {
  const router = useRouter();
  const t = useTranslations("adminDashboard.editStore");

  const [formData, setFormData] = useState(emptyForm);
  const [owner, setOwner] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStore = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await getStoreById(storeId);
        const store = data.store;

        setOwner(store.owner || null);
        setFormData({
          name: store.name || "",
          nameAr: store.nameAr || "",
          slug: store.slug || "",
          description: store.description || "",
          descriptionAr: store.descriptionAr || "",
          contactEmail: store.contactEmail || "",
          contactPhone: store.contactPhone || "",
          address: { ...emptyForm.address, ...store.address },
          socialLinks: { ...emptyForm.socialLinks, ...store.socialLinks },
          policies: { ...emptyForm.policies, ...store.policies },
          logo: { url: store.logo?.url || "" },
          banner: { url: store.banner?.url || "" },
          status: store.status || "pending",
          isActive: Boolean(store.isActive),
          isFeatured: Boolean(store.isFeatured),
        });
      } catch (err) {
        setError(err.message || "Failed to fetch store");
      } finally {
        setLoading(false);
      }
    };

    fetchStore();
  }, [storeId]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleNestedChange = (group, field) => (e) => {
    const { value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [group]: { ...prev[group], [field]: value },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const payload = {
        name: formData.name.trim(),
        nameAr: formData.nameAr.trim(),
        slug: formData.slug.trim().toLowerCase(),
        description: formData.description.trim(),
        descriptionAr: formData.descriptionAr.trim(),
        contactEmail: formData.contactEmail.trim(),
        contactPhone: formData.contactPhone.trim(),
        address: formData.address,
        socialLinks: formData.socialLinks,
        policies: formData.policies,
        logo: formData.logo,
        banner: formData.banner,
        status: formData.status,
        isActive: formData.isActive,
        isFeatured: formData.isFeatured,
      };

      const data = await updateStore(storeId, payload);

      setMessage(data.message || "Store updated successfully");
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full max-w-3xl border border-border bg-bg p-6">
        <p className="text-sm text-muted">{t("loading")}</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl border border-border bg-bg p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-text">{t("title")}</h2>
          <p className="mt-2 text-sm text-muted">
            {owner ? t("ownedBy", { name: owner.name, email: owner.email }) : ""}
          </p>
        </div>

        <button
          type="button"
          onClick={() => router.push("/admin-dashboard/stores-settings")}
          className="border border-border bg-white px-4 py-2 text-sm font-medium text-text transition hover:bg-bg"
        >
          {t("backToStores")}
        </button>
      </div>

      {error && (
        <p className="mb-4 border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-text">{t("nameLabel")}</label>
            <input
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className="w-full border border-border bg-white px-3 py-2 text-sm text-text outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-text">
              {t("nameArLabel")} <span className="text-xs text-muted">(اختياري)</span>
            </label>
            <input
              name="nameAr"
              dir="rtl"
              value={formData.nameAr}
              onChange={handleChange}
              placeholder="اسم المتجر بالعربية"
              className="w-full border border-border bg-white px-3 py-2 text-sm text-text outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-text">{t("slugLabel")}</label>
            <input
              name="slug"
              value={formData.slug}
              onChange={handleChange}
              required
              className="w-full border border-border bg-white px-3 py-2 text-sm text-text outline-none focus:border-primary"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-text">{t("descriptionLabel")}</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              className="w-full border border-border bg-white px-3 py-2 text-sm text-text outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-text">
              {t("descriptionArLabel")} <span className="text-xs text-muted">(اختياري)</span>
            </label>
            <textarea
              name="descriptionAr"
              dir="rtl"
              value={formData.descriptionAr}
              onChange={handleChange}
              rows={3}
              placeholder="وصف المتجر بالعربية"
              className="w-full border border-border bg-white px-3 py-2 text-sm text-text outline-none focus:border-primary"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-text">{t("contactEmailLabel")}</label>
            <input
              name="contactEmail"
              value={formData.contactEmail}
              onChange={handleChange}
              className="w-full border border-border bg-white px-3 py-2 text-sm text-text outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-text">{t("contactPhoneLabel")}</label>
            <input
              name="contactPhone"
              value={formData.contactPhone}
              onChange={handleChange}
              className="w-full border border-border bg-white px-3 py-2 text-sm text-text outline-none focus:border-primary"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-text">{t("logoUrlLabel")}</label>
            <input
              value={formData.logo.url}
              onChange={handleNestedChange("logo", "url")}
              className="w-full border border-border bg-white px-3 py-2 text-sm text-text outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-text">{t("bannerUrlLabel")}</label>
            <input
              value={formData.banner.url}
              onChange={handleNestedChange("banner", "url")}
              className="w-full border border-border bg-white px-3 py-2 text-sm text-text outline-none focus:border-primary"
            />
          </div>
        </div>

        <fieldset className="border border-border p-4">
          <legend className="px-2 text-sm font-medium text-text">{t("addressSection")}</legend>
          <div className="grid gap-4 sm:grid-cols-3">
            {Object.keys(emptyForm.address).map((field) => (
              <div key={field}>
                <label className="mb-2 block text-xs font-medium capitalize text-muted">
                  {field}
                </label>
                <input
                  value={formData.address[field]}
                  onChange={handleNestedChange("address", field)}
                  className="w-full border border-border bg-white px-3 py-2 text-sm text-text outline-none focus:border-primary"
                />
              </div>
            ))}
          </div>
        </fieldset>

        <fieldset className="border border-border p-4">
          <legend className="px-2 text-sm font-medium text-text">{t("socialLinksSection")}</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            {Object.keys(emptyForm.socialLinks).map((field) => (
              <div key={field}>
                <label className="mb-2 block text-xs font-medium capitalize text-muted">
                  {field}
                </label>
                <input
                  value={formData.socialLinks[field]}
                  onChange={handleNestedChange("socialLinks", field)}
                  className="w-full border border-border bg-white px-3 py-2 text-sm text-text outline-none focus:border-primary"
                />
              </div>
            ))}
          </div>
        </fieldset>

        <fieldset className="border border-border p-4">
          <legend className="px-2 text-sm font-medium text-text">{t("policiesSection")}</legend>
          <div className="space-y-4">
            {Object.keys(emptyForm.policies).map((field) => (
              <div key={field}>
                <label className="mb-2 block text-xs font-medium capitalize text-muted">
                  {field}
                </label>
                <textarea
                  value={formData.policies[field]}
                  onChange={handleNestedChange("policies", field)}
                  rows={2}
                  className="w-full border border-border bg-white px-3 py-2 text-sm text-text outline-none focus:border-primary"
                />
              </div>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-2 block text-sm font-medium text-text">{t("statusLabel")}</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full border border-border bg-white px-3 py-2 text-sm text-text outline-none focus:border-primary"
            >
              {["pending", "approved", "rejected", "suspended"].map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <label className="flex items-center gap-3 self-end border border-border bg-white px-3 py-2 text-sm text-text">
            <input
              name="isActive"
              type="checkbox"
              checked={formData.isActive}
              onChange={handleChange}
              className="h-4 w-4 accent-primary"
            />
            {t("activeLabel")}
          </label>

          <label className="flex items-center gap-3 self-end border border-border bg-white px-3 py-2 text-sm text-text">
            <input
              name="isFeatured"
              type="checkbox"
              checked={formData.isFeatured}
              onChange={handleChange}
              className="h-4 w-4 accent-primary"
            />
            {t("featuredLabel")}
          </label>
        </div>

        {message && (
          <p className="border border-primary bg-primary/10 px-3 py-2 text-sm text-text">
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="w-full border border-primary bg-primary px-4 py-3 text-sm font-medium text-text transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-70"
        >
          {saving ? t("saving") : t("save")}
        </button>
      </form>
    </div>
  );
}
