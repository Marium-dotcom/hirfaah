"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  FiArrowLeft,
  FiArrowRight,
  FiCheck,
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
import { submitApplication } from "@/lib/api/applications";

const inputClass =
  "w-full border border-border px-3 py-3 text-sm text-text outline-none focus:border-primary";
const labelClass = "mb-2 block text-sm font-medium text-text";
const sectionTitleClass = "text-lg font-semibold text-text";

export default function BecomeASellerForm() {
  const t = useTranslations("becomeASeller");
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [idFrontPreview, setIdFrontPreview] = useState(null);
  const [idBackPreview, setIdBackPreview] = useState(null);
  const formRef = useRef(null);

  const handleFileChange = (side) => (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    side === "front" ? setIdFrontPreview(url) : setIdBackPreview(url);
  };

  const nextStep = () => setStep((prev) => Math.min(prev + 1, 2));
  const prevStep = () => setStep((prev) => Math.max(prev - 1, 1));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await submitApplication(new FormData(formRef.current));
      setSubmitted(true);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-6 border border-border bg-white p-12 text-center">
        <div className="flex h-20 w-20 items-center justify-center bg-primary/10">
          <FiCheck size={36} className="text-primary" />
        </div>
        <div>
          <h2 className="text-2xl font-semibold text-text">Application submitted!</h2>
          <p className="mt-2 max-w-sm text-sm text-muted">
            Thank you for applying. Our team will review your application and get back to you soon.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl overflow-hidden border border-border bg-white p-6 sm:p-10">
      {/* Header */}
      <div className="mb-8 text-center">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
          {t("label")}
        </span>
        <h1 className="mt-3 text-3xl font-semibold text-text">{t("title")}</h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted">
          {t("description")}
        </p>
      </div>

      {/* Progress bar */}
      <div className="mb-8">
        <div className="mb-2 flex items-center justify-between text-xs text-muted">
          <span>{t("progress.step", { step, total: 2 })}</span>
          <span>{step === 1 ? t("progress.basic") : t("progress.verification")}</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-border">
          <div
            className={`h-full bg-primary transition-all duration-300 ${step === 1 ? "w-1/2" : "w-full"}`}
          />
        </div>
      </div>

      <form ref={formRef} onSubmit={handleSubmit} className="space-y-10">
        {/* ── Step 1 — always in DOM, hidden when on step 2 ── */}
        <div className={step === 1 ? "space-y-10" : "hidden"}>
          <fieldset className="space-y-5">
            <legend className={sectionTitleClass}>{t("personal.title")}</legend>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="fullName" className={labelClass}>{t("personal.fullName.label")}</label>
                <div className="flex items-center border border-border px-3 focus-within:border-primary">
                  <FiUser className="me-2 text-muted" size={18} />
                  <input id="fullName" name="fullName" type="text"
                    placeholder={t("personal.fullName.placeholder")}
                    className="w-full py-3 text-sm text-text outline-none" />
                </div>
              </div>

              <div>
                <label htmlFor="phone" className={labelClass}>{t("personal.phone.label")}</label>
                <div className="flex items-center border border-border px-3 focus-within:border-primary">
                  <FiPhone className="me-2 text-muted" size={18} />
                  <input id="phone" name="phone" type="tel"
                    placeholder={t("personal.phone.placeholder")}
                    className="w-full py-3 text-sm text-text outline-none" />
                </div>
              </div>

              <div>
                <label htmlFor="email" className={labelClass}>{t("personal.email.label")}</label>
                <div className="flex items-center border border-border px-3 focus-within:border-primary">
                  <FiMail className="me-2 text-muted" size={18} />
                  <input id="email" name="email" type="email"
                    placeholder={t("personal.email.placeholder")}
                    className="w-full py-3 text-sm text-text outline-none" />
                </div>
              </div>

              {/* <div>
                <label htmlFor="password" className={labelClass}>{t("personal.password.label")}</label>
                <div className="flex items-center border border-border px-3 focus-within:border-primary">
                  <FiLock className="me-2 text-muted" size={18} />
                  <input id="password" name="password" type="password" minLength={6}
                    placeholder={t("personal.password.placeholder")}
                    className="w-full py-3 text-sm text-text outline-none" />
                </div>
              </div> */}

              <div>
                <label htmlFor="nationalId" className={labelClass}>{t("personal.nationalId.label")}</label>
                <div className="flex items-center border border-border px-3 focus-within:border-primary">
                  <FiCreditCard className="me-2 text-muted" size={18} />
                  <input id="nationalId" name="nationalId" type="text"
                    placeholder={t("personal.nationalId.placeholder")}
                    className="w-full py-3 text-sm text-text outline-none" />
                </div>
              </div>

              <div>
                <label htmlFor="city" className={labelClass}>{t("personal.city.label")}</label>
                <div className="flex items-center border border-border px-3 focus-within:border-primary">
                  <FiMapPin className="me-2 text-muted" size={18} />
                  <input id="city" name="city" type="text"
                    placeholder={t("personal.city.placeholder")}
                    className="w-full py-3 text-sm text-text outline-none" />
                </div>
              </div>
            </div>
          </fieldset>

          <fieldset className="space-y-5">
            <legend className={sectionTitleClass}>{t("store.title")}</legend>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="storeName" className={labelClass}>{t("store.name.label")}</label>
                <div className="flex items-center border border-border px-3 focus-within:border-primary">
                  <FiHome className="me-2 text-muted" size={18} />
                  <input id="storeName" name="storeName" type="text"
                    placeholder={t("store.name.placeholder")}
                    className="w-full py-3 text-sm text-text outline-none" />
                </div>
              </div>

              <div>
                <label htmlFor="craftCategory" className={labelClass}>{t("store.category.label")}</label>
                <select id="craftCategory" name="craftCategory" defaultValue="" className={inputClass}>
                  <option value="" disabled>{t("store.category.placeholder")}</option>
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
              <label htmlFor="storeDescription" className={labelClass}>{t("store.description.label")}</label>
              <textarea id="storeDescription" name="storeDescription" rows={4}
                placeholder={t("store.description.placeholder")}
                className={inputClass} />
            </div>
          </fieldset>
        </div>

        {/* ── Step 2 — always in DOM, hidden when on step 1 ── */}
        <div className={step === 2 ? "space-y-10" : "hidden"}>
          <fieldset className="space-y-5">
            <legend className={sectionTitleClass}>{t("identity.title")}</legend>
            <p className="text-xs text-muted">{t("identity.note")}</p>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {[
                { id: "idFront", label: t("identity.front.label"), cta: t("identity.front.cta"), preview: idFrontPreview, side: "front" },
                { id: "idBack",  label: t("identity.back.label"),  cta: t("identity.back.cta"),  preview: idBackPreview,  side: "back"  },
              ].map(({ id, label, cta, preview, side }) => (
                <div key={id}>
                  <label htmlFor={id} className={labelClass}>{label}</label>
                  <label htmlFor={id}
                    className={`relative flex h-36 cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden border border-dashed text-center transition ${
                      preview ? "border-primary" : "border-border hover:border-primary"
                    }`}>
                    {preview ? (
                      <>
                        <img src={preview} alt={label} className="h-full w-full object-cover" />
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-black/40 opacity-0 transition hover:opacity-100">
                          <FiUpload size={18} className="text-white" />
                          <span className="text-xs text-white">Change</span>
                        </div>
                        <span className="absolute bottom-1.5 inset-e-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-primary">
                          <FiCheck size={13} className="text-white" />
                        </span>
                      </>
                    ) : (
                      <>
                        <FiUpload size={20} className="text-muted" />
                        <span className="text-xs text-muted">{cta}</span>
                      </>
                    )}
                    <input id={id} name={id} type="file" accept="image/*"
                      onChange={handleFileChange(side)} className="hidden" />
                  </label>
                </div>
              ))}
            </div>
          </fieldset>

          <div className="flex items-start gap-2">
            <input id="terms" name="terms" type="checkbox"
              className="mt-1 h-4 w-4 border-border" />
            <label htmlFor="terms" className="text-sm text-muted">
              {t.rich("terms", {
                link: (chunks) => (
                  <Link href="/seller-terms" target="_blank" className="font-medium text-primary underline underline-offset-2 hover:opacity-80">
                    {chunks}
                  </Link>
                ),
              })}
            </label>
          </div>
        </div>

        {/* ── Navigation ── */}
        <div className="flex items-center justify-between gap-4">
          {step > 1 ? (
            <button type="button" onClick={prevStep}
              className="inline-flex items-center gap-2 border border-border px-4 py-3 text-sm font-medium text-text transition hover:border-primary">
              <FiArrowLeft size={16} />
              {t("nav.back")}
            </button>
          ) : (
            <div />
          )}

          {step < 2 ? (
            <button type="button" onClick={nextStep}
              className="inline-flex items-center gap-2 border border-primary bg-primary px-4 py-3 text-sm font-medium text-text transition hover:opacity-90">
              {t("nav.next")}
              <FiArrowRight size={16} />
            </button>
          ) : (
            <div className="flex flex-col items-end gap-2">
              {error && <p className="text-xs text-red-500">{error}</p>}
              <button type="submit" disabled={loading}
                className="border border-primary bg-primary px-6 py-3 text-sm font-medium text-text transition hover:opacity-90 disabled:opacity-60">
                {loading ? "Submitting…" : t("nav.submit")}
              </button>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
