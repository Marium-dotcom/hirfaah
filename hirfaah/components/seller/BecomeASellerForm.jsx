"use client";

import { useState } from "react";
import {
  FiArrowLeft,
  FiArrowRight,
  FiCreditCard,
  FiHome,
  FiLock,
  FiMail,
  FiMapPin,
  FiPhone,
  FiUpload,
  FiUser,
} from "react-icons/fi";
import { useTranslations } from "next-intl";

const inputClass =
  "w-full border border-border px-3 py-3 text-sm text-text outline-none focus:border-primary";

const labelClass = "mb-2 block text-sm font-medium text-text";
const sectionTitleClass = "text-lg font-semibold text-text";

export default function BecomeASellerForm() {
  const t = useTranslations("becomeASeller");
  const [step, setStep] = useState(1);

  const nextStep = () => setStep((prev) => Math.min(prev + 1, 2));
  const prevStep = () => setStep((prev) => Math.max(prev - 1, 1));

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("submitted");
  };

  return (
    <div className="mx-auto w-full max-w-3xl overflow-hidden border border-border bg-white p-6 sm:p-10">
      <div className="mb-8 text-center">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
          {t("label")}
        </span>
        <h1 className="mt-3 text-3xl font-semibold text-text">
          {t("title")}
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted">
          {t("description")}
        </p>
      </div>

      <div className="mb-8">
        <div className="mb-2 flex items-center justify-between text-xs text-muted">
          <span>{t("progress.step", { step, total: 2 })}</span>
          <span>{step === 1 ? t("progress.basic") : t("progress.verification")}</span>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-border">
          <div
            className={`h-full bg-primary transition-all duration-300 ${
              step === 1 ? "w-1/2" : "w-full"
            }`}
          />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-10">
        {step === 1 && (
          <div className="space-y-10">
            <fieldset className="space-y-5">
              <legend className={sectionTitleClass}>{t("personal.title")}</legend>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="fullName" className={labelClass}>
                    {t("personal.fullName.label")}
                  </label>
                  <div className="flex items-center border border-border px-3 focus-within:border-primary">
                    <FiUser className="me-2 text-muted" size={18} />
                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      placeholder={t("personal.fullName.placeholder")}
                      required
                      className="w-full py-3 text-sm text-text outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="phone" className={labelClass}>
                    {t("personal.phone.label")}
                  </label>
                  <div className="flex items-center border border-border px-3 focus-within:border-primary">
                    <FiPhone className="me-2 text-muted" size={18} />
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      placeholder={t("personal.phone.placeholder")}
                      required
                      className="w-full py-3 text-sm text-text outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="email" className={labelClass}>
                    {t("personal.email.label")}
                  </label>
                  <div className="flex items-center border border-border px-3 focus-within:border-primary">
                    <FiMail className="me-2 text-muted" size={18} />
                    <input
                      id="email"
                      name="email"
                      type="email"
                      placeholder={t("personal.email.placeholder")}
                      required
                      className="w-full py-3 text-sm text-text outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="password" className={labelClass}>
                    {t("personal.password.label")}
                  </label>
                  <div className="flex items-center border border-border px-3 focus-within:border-primary">
                    <FiLock className="me-2 text-muted" size={18} />
                    <input
                      id="password"
                      name="password"
                      type="password"
                      placeholder={t("personal.password.placeholder")}
                      required
                      minLength={6}
                      className="w-full py-3 text-sm text-text outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="nationalId" className={labelClass}>
                    {t("personal.nationalId.label")}
                  </label>
                  <div className="flex items-center border border-border px-3 focus-within:border-primary">
                    <FiCreditCard className="me-2 text-muted" size={18} />
                    <input
                      id="nationalId"
                      name="nationalId"
                      type="text"
                      placeholder={t("personal.nationalId.placeholder")}
                      required
                      className="w-full py-3 text-sm text-text outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="city" className={labelClass}>
                    {t("personal.city.label")}
                  </label>
                  <div className="flex items-center border border-border px-3 focus-within:border-primary">
                    <FiMapPin className="me-2 text-muted" size={18} />
                    <input
                      id="city"
                      name="city"
                      type="text"
                      placeholder={t("personal.city.placeholder")}
                      required
                      className="w-full py-3 text-sm text-text outline-none"
                    />
                  </div>
                </div>
              </div>
            </fieldset>

            <fieldset className="space-y-5">
              <legend className={sectionTitleClass}>{t("store.title")}</legend>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="storeName" className={labelClass}>
                    {t("store.name.label")}
                  </label>
                  <div className="flex items-center border border-border px-3 focus-within:border-primary">
                    <FiHome className="me-2 text-muted" size={18} />
                    <input
                      id="storeName"
                      name="storeName"
                      type="text"
                      placeholder={t("store.name.placeholder")}
                      required
                      className="w-full py-3 text-sm text-text outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="craftCategory" className={labelClass}>
                    {t("store.category.label")}
                  </label>
                  <select
                    id="craftCategory"
                    name="craftCategory"
                    defaultValue=""
                    required
                    className={inputClass}
                  >
                    <option value="" disabled>
                      {t("store.category.placeholder")}
                    </option>
                    <option value="pottery">{t("store.category.pottery")}</option>
                    <option value="textiles">{t("store.category.textiles")}</option>
                    <option value="jewelry">{t("store.category.jewelry")}</option>
                    <option value="leather">{t("store.category.leather")}</option>
                    <option value="woodwork">{t("store.category.woodwork")}</option>
                    <option value="home-decor">{t("store.category.homeDecor")}</option>
                    <option value="other">{t("store.category.other")}</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="storeDescription" className={labelClass}>
                  {t("store.description.label")}
                </label>
                <textarea
                  id="storeDescription"
                  name="storeDescription"
                  rows={4}
                  placeholder={t("store.description.placeholder")}
                  required
                  className={inputClass}
                />
              </div>
            </fieldset>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-10">
            <fieldset className="space-y-5">
              <legend className={sectionTitleClass}>{t("identity.title")}</legend>
              <p className="text-xs text-muted">
                {t("identity.note")}
              </p>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="idFront" className={labelClass}>
                    {t("identity.front.label")}
                  </label>
                  <label
                    htmlFor="idFront"
                    className="flex h-32 cursor-pointer flex-col items-center justify-center gap-2 border border-dashed border-border text-center transition hover:border-primary"
                  >
                    <FiUpload size={20} className="text-muted" />
                    <span className="text-xs text-muted">
                      {t("identity.front.cta")}
                    </span>
                    <input
                      id="idFront"
                      name="idFront"
                      type="file"
                      accept="image/*"
                      required
                      className="hidden"
                    />
                  </label>
                </div>

                <div>
                  <label htmlFor="idBack" className={labelClass}>
                    {t("identity.back.label")}
                  </label>
                  <label
                    htmlFor="idBack"
                    className="flex h-32 cursor-pointer flex-col items-center justify-center gap-2 border border-dashed border-border text-center transition hover:border-primary"
                  >
                    <FiUpload size={20} className="text-muted" />
                    <span className="text-xs text-muted">
                      {t("identity.back.cta")}
                    </span>
                    <input
                      id="idBack"
                      name="idBack"
                      type="file"
                      accept="image/*"
                      required
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </fieldset>

            <div className="flex items-start gap-2">
              <input
                id="terms"
                name="terms"
                type="checkbox"
                required
                className="mt-1 h-4 w-4 border-border"
              />
              <label htmlFor="terms" className="text-sm text-muted">
                {t("terms")}
              </label>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between gap-4">
          {step > 1 ? (
            <button
              type="button"
              onClick={prevStep}
              className="inline-flex items-center gap-2 border border-border px-4 py-3 text-sm font-medium text-text transition hover:border-primary"
            >
              <FiArrowLeft size={16} />
              {t("nav.back")}
            </button>
          ) : (
            <div />
          )}

          {step < 2 ? (
            <button
              type="button"
              onClick={nextStep}
              className="inline-flex items-center gap-2 border border-primary bg-primary px-4 py-3 text-sm font-medium text-text transition hover:opacity-90"
            >
              {t("nav.next")}
              <FiArrowRight size={16} />
            </button>
          ) : (
            <button
              type="submit"
              className="border border-primary bg-primary px-6 py-3 text-sm font-medium text-text transition hover:opacity-90"
            >
              {t("nav.submit")}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
