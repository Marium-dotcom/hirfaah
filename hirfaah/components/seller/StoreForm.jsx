"use client";

import { useEffect, useState } from "react";
import { ApiError } from "@/lib/api/client";
import { createStore, getMyStore, updateMyStore } from "@/lib/api/stores";
import SingleImageUploader from "@/components/shared/SingleImageUploader";

const emptyForm = {
  name: "",
  nameAr: "",
  slug: "",
  description: "",
  descriptionAr: "",
  contactEmail: "",
  contactPhone: "",
  address: {
    country: "Egypt",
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
};

const inputClass =
  "w-full border border-border bg-white px-3 py-2 text-sm text-text outline-none focus:border-primary";

const labelClass = "mb-2 block text-sm font-medium text-text";

export default function StoreForm() {
  const [formData, setFormData] = useState(emptyForm);
  const [mode, setMode] = useState("create");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStore = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await getMyStore();
        const store = data.store;

        setMode("edit");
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
        });
      } catch (err) {
        if (err instanceof ApiError && err.status === 404) {
          setMode("create");
        } else {
          setError(err.message || "Failed to load your store");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchStore();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({ ...prev, [name]: value }));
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
    };

    try {
      if (mode === "create") {
        const data = await createStore(payload);
        setMessage(data.message || "Store created successfully");
        setMode("edit");
      } else {
        const data = await updateMyStore(payload);
        setMessage(data.message || "Store updated successfully");
      }
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full max-w-3xl border border-border bg-white p-6">
        <p className="text-sm text-muted">Loading your store...</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl border border-border bg-white p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-text">
          {mode === "create" ? "Create your store" : "Your store"}
        </h2>
        <p className="mt-2 text-sm text-muted">
          {mode === "create"
            ? "Set up your storefront so customers can discover your handmade products."
            : "Update your storefront details."}
        </p>
      </div>

      {error && (
        <p className="mb-4 border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {message && (
        <p className="mb-4 border border-primary bg-primary/10 px-3 py-2 text-sm text-text">
          {message}
        </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Store name</label>
            <input
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="e.g. Nile Pottery Studio"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>
              Arabic name <span className="text-xs text-muted">(اختياري)</span>
            </label>
            <input
              name="nameAr"
              dir="rtl"
              value={formData.nameAr}
              onChange={handleChange}
              placeholder="اسم المتجر بالعربية"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Slug</label>
            <input
              name="slug"
              value={formData.slug}
              onChange={handleChange}
              placeholder="auto-generated from name if left blank"
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              placeholder="Tell customers about your craft and what makes it special"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>
              Arabic description <span className="text-xs text-muted">(اختياري)</span>
            </label>
            <textarea
              name="descriptionAr"
              dir="rtl"
              value={formData.descriptionAr}
              onChange={handleChange}
              rows={3}
              placeholder="وصف المتجر بالعربية"
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Contact email</label>
            <input
              name="contactEmail"
              type="email"
              value={formData.contactEmail}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Contact phone</label>
            <input
              name="contactPhone"
              value={formData.contactPhone}
              onChange={handleChange}
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Logo</label>
            <SingleImageUploader
              endpoint="storeLogo"
              value={formData.logo.url}
              onChange={(url) =>
                setFormData((prev) => ({ ...prev, logo: { url } }))
              }
              aspectClass="h-24 object-contain"
            />
          </div>

          <div>
            <label className={labelClass}>Banner</label>
            <SingleImageUploader
              endpoint="storeBanner"
              value={formData.banner.url}
              onChange={(url) =>
                setFormData((prev) => ({ ...prev, banner: { url } }))
              }
              aspectClass="h-24"
            />
          </div>
        </div>

        <fieldset className="border border-border p-4">
          <legend className="px-2 text-sm font-medium text-text">
            Address
          </legend>
          <div className="grid gap-4 sm:grid-cols-3">
            {Object.keys(emptyForm.address).map((field) => (
              <div key={field}>
                <label className="mb-2 block text-xs font-medium capitalize text-muted">
                  {field}
                </label>
                <input
                  value={formData.address[field]}
                  onChange={handleNestedChange("address", field)}
                  className={inputClass}
                />
              </div>
            ))}
          </div>
        </fieldset>

        <fieldset className="border border-border p-4">
          <legend className="px-2 text-sm font-medium text-text">
            Social links
          </legend>
          <div className="grid gap-4 sm:grid-cols-2">
            {Object.keys(emptyForm.socialLinks).map((field) => (
              <div key={field}>
                <label className="mb-2 block text-xs font-medium capitalize text-muted">
                  {field}
                </label>
                <input
                  value={formData.socialLinks[field]}
                  onChange={handleNestedChange("socialLinks", field)}
                  className={inputClass}
                />
              </div>
            ))}
          </div>
        </fieldset>

        <fieldset className="border border-border p-4">
          <legend className="px-2 text-sm font-medium text-text">
            Policies
          </legend>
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
                  className={inputClass}
                />
              </div>
            ))}
          </div>
        </fieldset>

        <button
          type="submit"
          disabled={saving}
          className="w-full border border-primary bg-primary px-4 py-3 text-sm font-medium text-text transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {saving
            ? "Saving..."
            : mode === "create"
              ? "Create store"
              : "Save changes"}
        </button>
      </form>
    </div>
  );
}
