"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  FiAlertCircle,
  FiArrowLeft,
  FiCheck,
  FiCreditCard,
  FiHome,
  FiMail,
  FiMapPin,
  FiPhone,
  FiShoppingBag,
  FiUser,
} from "react-icons/fi";
import { useCart } from "@/context/CartContext";
import { useTranslations, useLocale } from "next-intl";
import { loc } from "@/lib/i18n";
import { placeOrder } from "@/lib/api/orders";
import { getPaymentConfig } from "@/lib/api/payments";
import { calculateServiceFee } from "@/lib/commission";

const GOVERNORATES = [
  "Alexandria", "Aswan", "Asyut", "Beheira", "Beni Suef", "Cairo",
  "Dakahlia", "Damietta", "Faiyum", "Gharbia", "Giza", "Ismailia",
  "Kafr El Sheikh", "Luxor", "Matruh", "Minya", "Monufia", "New Valley",
  "North Sinai", "Port Said", "Qalyubia", "Qena", "Red Sea", "Sharqia",
  "Sohag", "South Sinai", "Suez",
];

const GOVERNORATES_AR = [
  "الإسكندرية", "أسوان", "أسيوط", "البحيرة", "بني سويف", "القاهرة",
  "الدقهلية", "دمياط", "الفيوم", "الغربية", "الجيزة", "الإسماعيلية",
  "كفر الشيخ", "الأقصر", "مطروح", "المنيا", "المنوفية", "الوادي الجديد",
  "شمال سيناء", "بور سعيد", "القليوبية", "قنا", "البحر الأحمر", "الشرقية",
  "سوهاج", "جنوب سيناء", "السويس",
];

const inputClass =
  "w-full border border-border px-3 py-3 text-sm text-text outline-none focus:border-primary bg-white";
const labelClass = "mb-1.5 block text-sm font-medium text-text";

export default function GuestCheckoutForm() {
  const t = useTranslations("checkout");
  const locale = useLocale();
  const { items, cartTotal, clearCart } = useCart();
  const governorates = locale === "ar" ? GOVERNORATES_AR : GOVERNORATES;

  const shippingByStore = new Map();
  items.forEach((item) => {
    const store = item.store;
    if (store?._id) shippingByStore.set(store._id, store.shippingPrice || 0);
  });
  const shippingTotal = [...shippingByStore.values()].reduce((sum, p) => sum + p, 0);
  const hasMultipleVendors = shippingByStore.size > 1;
  const serviceFee = calculateServiceFee(cartTotal + shippingTotal);
  const grandTotal = cartTotal + shippingTotal + serviceFee;

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    governorate: "",
    city: "",
    street: "",
    building: "",
    notes: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [paymobEnabled, setPaymobEnabled] = useState(false);

  useEffect(() => {
    let cancelled = false;

    getPaymentConfig()
      .then((data) => {
        if (!cancelled) setPaymobEnabled(Boolean(data?.paymobEnabled));
      })
      .catch(() => {
        // Online payment stays hidden; COD keeps working
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const set = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = await placeOrder({
        items: items.map((item) => ({
          product: item._id,
          name: item.name,
          nameAr: item.nameAr || "",
          slug: item.slug,
          price: item.price,
          qty: item.qty,
          image: item.images?.[0]?.url || "",
          selectedOptions: item.selectedOptions || [],
        })),
        customer: {
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
        },
        address: {
          governorate: form.governorate,
          city: form.city,
          street: form.street,
          building: form.building,
          notes: form.notes,
        },
        paymentMethod,
      });
      clearCart();

      if (data?.payment?.url) {
        // Hand the customer to Paymob's hosted checkout to complete payment
        window.location.href = data.payment.url;
        return;
      }

      setSubmitted(true);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center gap-6 py-20 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
          <FiCheck size={36} className="text-primary" />
        </div>
        <div>
          <h2 className="text-2xl font-semibold text-text">{t("success.title")}</h2>
          <p className="mt-2 max-w-sm text-sm text-muted">{t("success.message")}</p>
        </div>
        <Link
          href="/"
          className="border border-primary bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
        >
          {t("success.cta")}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      {/* Page header */}
      <div className="mb-8">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
          {t("label")}
        </span>
        <h1 className="mt-1 text-2xl font-semibold text-text">{t("title")}</h1>
        <Link
          href="/cart"
          className="mt-2 inline-flex items-center gap-1.5 text-sm text-muted transition hover:text-primary"
        >
          <FiArrowLeft size={14} />
          {t("backToCart")}
        </Link>
      </div>

      {hasMultipleVendors && (
        <div className="mb-8 flex items-start gap-2 border border-primary/30 bg-primary/5 px-4 py-3 text-sm text-text">
          <FiAlertCircle size={16} className="mt-0.5 shrink-0 text-primary" />
          <span>{t("multiVendorNotice")}</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
          {/* ── Left column: form sections ── */}
          <div className="flex-1 space-y-8">
            {/* Contact */}
            <section className="border border-border bg-white p-6">
              <h2 className="mb-5 flex items-center gap-2 text-base font-semibold text-text">
                <FiUser size={16} className="text-primary" />
                {t("contact.title")}
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className={labelClass}>{t("contact.fullName.label")}</label>
                  <input
                    type="text"
                    value={form.fullName}
                    onChange={set("fullName")}
                    placeholder={t("contact.fullName.placeholder")}
                    required
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>{t("contact.email.label")}</label>
                  <div className="flex items-center border border-border bg-white px-3 focus-within:border-primary">
                    <FiMail size={16} className="shrink-0 text-muted" />
                    <input
                      type="email"
                      value={form.email}
                      onChange={set("email")}
                      placeholder={t("contact.email.placeholder")}
                      required
                      className="w-full bg-white py-3 ps-2 text-sm text-text outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>{t("contact.phone.label")}</label>
                  <div className="flex items-center border border-border bg-white px-3 focus-within:border-primary">
                    <FiPhone size={16} className="shrink-0 text-muted" />
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={set("phone")}
                      placeholder={t("contact.phone.placeholder")}
                      required
                      className="w-full bg-white py-3 ps-2 text-sm text-text outline-none"
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Delivery address */}
            <section className="border border-border bg-white p-6">
              <h2 className="mb-5 flex items-center gap-2 text-base font-semibold text-text">
                <FiMapPin size={16} className="text-primary" />
                {t("delivery.title")}
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>{t("delivery.governorate.label")}</label>
                  <select
                    value={form.governorate}
                    onChange={set("governorate")}
                    required
                    className={inputClass}
                  >
                    <option value="" disabled>
                      {t("delivery.governorate.placeholder")}
                    </option>
                    {governorates.map((gov) => (
                      <option key={gov} value={gov}>
                        {gov}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>{t("delivery.city.label")}</label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={set("city")}
                    placeholder={t("delivery.city.placeholder")}
                    required
                    className={inputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className={labelClass}>{t("delivery.street.label")}</label>
                  <div className="flex items-center border border-border bg-white px-3 focus-within:border-primary">
                    <FiHome size={16} className="shrink-0 text-muted" />
                    <input
                      type="text"
                      value={form.street}
                      onChange={set("street")}
                      placeholder={t("delivery.street.placeholder")}
                      required
                      className="w-full bg-white py-3 ps-2 text-sm text-text outline-none"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className={labelClass}>{t("delivery.building.label")}</label>
                  <input
                    type="text"
                    value={form.building}
                    onChange={set("building")}
                    placeholder={t("delivery.building.placeholder")}
                    className={inputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className={labelClass}>{t("delivery.notes.label")}</label>
                  <textarea
                    rows={3}
                    value={form.notes}
                    onChange={set("notes")}
                    placeholder={t("delivery.notes.placeholder")}
                    className={inputClass}
                  />
                </div>
              </div>
            </section>

            {/* Payment */}
            <section className="border border-border bg-white p-6">
              <h2 className="mb-4 text-base font-semibold text-text">
                {t("payment.title")}
              </h2>
              <div className="space-y-3">
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded border p-4 ${
                    paymentMethod === "cod"
                      ? "border-primary bg-primary/5"
                      : "border-border bg-white"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="cod"
                    checked={paymentMethod === "cod"}
                    onChange={() => setPaymentMethod("cod")}
                    className="mt-0.5"
                  />
                  <div>
                    <p className="text-sm font-semibold text-text">{t("payment.cod")}</p>
                    <p className="mt-0.5 text-xs text-muted">{t("payment.codNote")}</p>
                  </div>
                </label>

                {paymobEnabled && (
                  <label
                    className={`flex cursor-pointer items-start gap-3 rounded border p-4 ${
                      paymentMethod === "paymob"
                        ? "border-primary bg-primary/5"
                        : "border-border bg-white"
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value="paymob"
                      checked={paymentMethod === "paymob"}
                      onChange={() => setPaymentMethod("paymob")}
                      className="mt-0.5"
                    />
                    <div>
                      <p className="flex items-center gap-1.5 text-sm font-semibold text-text">
                        <FiCreditCard size={14} className="text-primary" />
                        {t("payment.online")}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">{t("payment.onlineNote")}</p>
                    </div>
                  </label>
                )}
              </div>
            </section>
          </div>

          {/* ── Right column: order summary ── */}
          <div className="w-full lg:w-80 lg:sticky lg:top-24">
            <div className="border border-border bg-white">
              <div className="border-b border-border px-5 py-4">
                <h2 className="text-base font-semibold text-text">
                  {t("summary.title")}
                </h2>
              </div>

              {/* Items */}
              <ul className="divide-y divide-border">
                {items.map((item) => {
                  const name = loc(item, "name", locale);
                  const image = item.images?.[0]?.url;
                  return (
                    <li key={item.cartKey} className="flex gap-3 px-5 py-3">
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden bg-primary/10">
                        {image ? (
                          <Image src={image} alt={name} fill sizes="56px" className="object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center">
                            <FiShoppingBag size={18} className="text-muted" />
                          </div>
                        )}
                        <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                          {item.qty}
                        </span>
                      </div>
                      <div className="flex flex-1 items-center justify-between gap-2 min-w-0">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-text">{name}</p>
                          {item.selectedOptions?.length > 0 && (
                            <p className="truncate text-xs text-muted">
                              {item.selectedOptions
                                .map(
                                  (option) =>
                                    `${loc(option, "name", locale)}: ${loc(option, "value", locale)}`
                                )
                                .join(" · ")}
                            </p>
                          )}
                        </div>
                        <p className="shrink-0 text-sm font-semibold text-secondary">
                          {(item.price * item.qty).toFixed(2)}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {/* Totals */}
              <div className="space-y-2 border-t border-border px-5 py-4 text-sm">
                <div className="flex justify-between text-muted">
                  <span>{t("summary.subtotal")}</span>
                  <span>{cartTotal.toFixed(2)} {t("currency")}</span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>{t("summary.shipping")}</span>
                  <span className="text-secondary">
                    {shippingTotal > 0
                      ? `${shippingTotal.toFixed(2)} ${t("currency")}`
                      : t("summary.shippingNote")}
                  </span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>{t("summary.serviceFee")}</span>
                  <span>{serviceFee.toFixed(2)} {t("currency")}</span>
                </div>
                <div className="flex justify-between border-t border-border pt-3 text-base font-semibold text-text">
                  <span>{t("summary.total")}</span>
                  <span>{grandTotal.toFixed(2)} {t("currency")}</span>
                </div>
                {shippingTotal > 0 && (
                  <p className="text-xs text-muted">{t("summary.shippingDisclaimer")}</p>
                )}
                <p className="text-xs text-muted">{t("summary.serviceFeeNote")}</p>
              </div>

              {/* Submit */}
              <div className="px-5 pb-5 space-y-3">
                {error && (
                  <p className="text-xs text-red-500">{error}</p>
                )}
                <button
                  type="submit"
                  disabled={loading || items.length === 0}
                  className="w-full bg-primary py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
                >
                  {loading ? t("submitting") : t("submit")}
                </button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
