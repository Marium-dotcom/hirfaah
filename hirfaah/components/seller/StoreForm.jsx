"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import {
  FiFileText,
  FiImage,
  FiInfo,
  FiLink,
  FiMapPin,
  FiShield,
  FiTruck,
} from "react-icons/fi";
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
  shippingPrice: "",
  policies: {
    returnPolicy: "",
    returnPolicyAr: "",
    shippingPolicy: "",
    shippingPolicyAr: "",
    warrantyPolicy: "",
    warrantyPolicyAr: "",
  },
  logo: { url: "" },
  banner: { url: "" },
};

const policyFields = ["returnPolicy", "shippingPolicy", "warrantyPolicy"];

const inputClass =
  "w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-text outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20";

const labelClass = "mb-2 block text-sm font-medium text-text";

const legendClass =
  "flex items-center gap-2 rounded-md bg-primary/10 px-3 py-1 text-sm font-medium text-text";

export default function StoreForm() {
  const t = useTranslations("sellerStoreForm");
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
          shippingPrice:
            store.shippingPrice !== undefined && store.shippingPrice !== null
              ? String(store.shippingPrice)
              : "",
          policies: { ...emptyForm.policies, ...store.policies },
          logo: { url: store.logo?.url || "" },
          banner: { url: store.banner?.url || "" },
        });
      } catch (err) {
        if (err instanceof ApiError && err.status === 404) {
          setMode("create");
        } else {
          setError(err.message || t("errors.loadFailed"));
        }
      } finally {
        setLoading(false);
      }
    };

    fetchStore();
  }, [t]);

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
      shippingPrice: formData.shippingPrice === "" ? 0 : Number(formData.shippingPrice),
      policies: formData.policies,
      logo: formData.logo,
      banner: formData.banner,
    };

    try {
      if (mode === "create") {
        const data = await createStore(payload);
        setMessage(data.message || t("success.created"));
        setMode("edit");
      } else {
        const data = await updateMyStore(payload);
        setMessage(data.message || t("success.updated"));
      }
    } catch (err) {
      setError(err.message || t("errors.somethingWrong"));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full max-w-3xl rounded-2xl border border-border bg-white p-6 shadow-sm">
        <p className="text-sm text-muted">{t("loading")}</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl rounded-2xl border border-border bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-6 flex items-start gap-3 border-b border-border pb-6">
        <span className="mt-1 inline-block h-8 w-1.5 rounded-full bg-primary" />
        <div>
          <h2 className="text-2xl font-semibold text-text">
            {mode === "create" ? t("create.title") : t("edit.title")}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {mode === "create" ? t("create.subtitle") : t("edit.subtitle")}
          </p>
        </div>
      </div>

      {error && (
        <p className="mb-4 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {message && (
        <p className="mb-4 rounded-lg border border-primary/40 bg-primary/10 px-3 py-2 text-sm text-text">
          {message}
        </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="rounded-xl border border-border bg-bg/40 p-5">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-text">
            <FiInfo className="text-primary" size={16} />
            {t("sections.basicInfo")}
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>{t("fields.name")}</label>
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder={t("fields.namePlaceholder")}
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

            {/* <div>
              <label className={labelClass}>{t("fields.slug")}</label>
              <input
                name="slug"
                value={formData.slug}
                onChange={handleChange}
                placeholder={t("fields.slugPlaceholder")}
                className={inputClass}
              />
            </div> */}

            <div>
              <label className={labelClass}>{t("fields.contactEmail")}</label>
              <input
                name="contactEmail"
                type="email"
                value={formData.contactEmail}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>{t("fields.contactPhone")}</label>
              <input
                name="contactPhone"
                value={formData.contactPhone}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-border bg-bg/40 p-5">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-text">
            <FiFileText className="text-primary" size={16} />
            {t("sections.description")}
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>{t("fields.description")}</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                placeholder={t("fields.descriptionPlaceholder")}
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
                rows={3}
                placeholder={t("fields.descriptionArPlaceholder")}
                className={inputClass}
              />
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-border bg-bg/40 p-5">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-text">
            <FiImage className="text-primary" size={16} />
            {t("sections.media")}
          </h3>
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className={labelClass}>{t("fields.logo")}</label>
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
              <label className={labelClass}>{t("fields.banner")}</label>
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
        </section>

        <fieldset className="rounded-xl border border-border bg-bg/40 p-5">
          <legend className={legendClass}>
            <FiMapPin className="text-primary" size={14} />
            {t("address.title")}
          </legend>
          <div className="grid gap-4 sm:grid-cols-3">
            {Object.keys(emptyForm.address).map((field) => (
              <div key={field}>
                <label className="mb-2 block text-xs font-medium text-muted">
                  {t(`address.${field}`)}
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

        <fieldset className="rounded-xl border border-border bg-bg/40 p-5">
          <legend className={legendClass}>
            <FiTruck className="text-primary" size={14} />
            {t("shipping.title")}
          </legend>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-2 block text-xs font-medium text-muted">
                {t("shipping.price")}
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                name="shippingPrice"
                value={formData.shippingPrice}
                onChange={handleChange}
                placeholder={t("shipping.pricePlaceholder")}
                className={inputClass}
              />
            </div>
          </div>
        </fieldset>

        <fieldset className="rounded-xl border border-border bg-bg/40 p-5">
          <legend className={legendClass}>
            <FiLink className="text-primary" size={14} />
            {t("socialLinks.title")}
          </legend>
          <div className="grid gap-4 sm:grid-cols-2">
            {Object.keys(emptyForm.socialLinks).map((field) => (
              <div key={field}>
                <label className="mb-2 block text-xs font-medium text-muted">
                  {t(`socialLinks.${field}`)}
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

        <fieldset className="rounded-xl border border-border bg-bg/40 p-5">
          <legend className={legendClass}>
            <FiShield className="text-primary" size={14} />
            {t("policies.title")}
          </legend>
          <div className="space-y-4">
            {policyFields.map((field) => (
              <div key={field} className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-medium text-muted">
                    {t(`policies.${field}`)}
                  </label>
                  <textarea
                    value={formData.policies[field]}
                    onChange={handleNestedChange("policies", field)}
                    rows={2}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-muted">
                    {t(`policies.${field}Ar`)}{" "}
                    <span className="text-xs text-muted">
                      {t("fields.optional")}
                    </span>
                  </label>
                  <textarea
                    dir="rtl"
                    value={formData.policies[`${field}Ar`]}
                    onChange={handleNestedChange("policies", `${field}Ar`)}
                    rows={2}
                    className={inputClass}
                  />
                </div>
              </div>
            ))}
          </div>
        </fieldset>

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-text shadow-sm shadow-primary/30 transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {saving
            ? t("create.submitting")
            : mode === "create"
              ? t("create.submit")
              : t("edit.submit")}
        </button>
      </form>
    </div>
  );
}
