"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { FiMail } from "react-icons/fi";
import { forgotPassword } from "@/lib/api/auth";

export default function ForgotPasswordForm() {
  const t = useTranslations("auth.forgotPassword");

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await forgotPassword(email);
      setSent(true);
    } catch (err) {
      setError(err.message || t("errors.generic"));
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="mx-auto w-full max-w-md border border-gray-200 bg-white p-6">
        <div className="mb-4">
          <h2 className="text-2xl font-semibold text-gray-900">{t("sentTitle")}</h2>
        </div>
        <p className="text-sm text-gray-600">
          {t.rich("sentMessage", {
            email,
            strong: (chunks) => <span className="font-medium">{chunks}</span>,
          })}
        </p>
        <a
          href="/login"
          className="mt-6 block text-center text-sm font-medium text-black underline"
        >
          {t("backToLogin")}
        </a>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-md border border-gray-200 bg-white p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-gray-900">{t("title")}</h2>
        <p className="mt-2 text-sm text-gray-600">{t("subtitle")}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-medium text-gray-700">
            {t("email.label")}
          </label>
          <div className="flex items-center border border-gray-300 px-3">
            <FiMail className="me-2 text-gray-500" size={18} />
            <input
              id="email"
              name="email"
              type="email"
              placeholder={t("email.placeholder")}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full py-3 text-sm text-gray-900 outline-none"
            />
          </div>
        </div>

        {error && (
          <p className="border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full border border-black bg-black px-4 py-3 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading ? t("submitting") : t("submit")}
        </button>

        <p className="text-center text-sm text-gray-600">
          {t("rememberPassword")}{" "}
          <a href="/login" className="font-medium text-black underline">
            {t("loginLink")}
          </a>
        </p>
      </form>
    </div>
  );
}
