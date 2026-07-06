"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { FiLock, FiEye, FiEyeOff } from "react-icons/fi";
import { resetPassword } from "@/lib/api/auth";

export default function ResetPasswordForm() {
  const t = useTranslations("auth.resetPassword");
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError(t("errors.tooShort"));
      return;
    }

    if (password !== confirm) {
      setError(t("errors.mismatch"));
      return;
    }

    setLoading(true);
    try {
      await resetPassword(token, password);
      router.push("/login?reset=1");
    } catch (err) {
      setError(err.message || t("errors.invalidOrExpired"));
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="mx-auto w-full max-w-md border border-gray-200 bg-white p-6">
        <p className="text-sm text-red-600">{t("invalidLink")}</p>
        <a href="/forgot-password" className="mt-4 block text-center text-sm font-medium text-black underline">
          {t("requestNewLink")}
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
          <label htmlFor="password" className="mb-2 block text-sm font-medium text-gray-700">
            {t("password.label")}
          </label>
          <div className="flex items-center border border-gray-300 px-3">
            <FiLock className="me-2 text-gray-500" size={18} />
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder={t("password.placeholder")}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full py-3 text-sm text-gray-900 outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="text-gray-500"
            >
              {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="confirm" className="mb-2 block text-sm font-medium text-gray-700">
            {t("confirm.label")}
          </label>
          <div className="flex items-center border border-gray-300 px-3">
            <FiLock className="me-2 text-gray-500" size={18} />
            <input
              id="confirm"
              name="confirm"
              type={showPassword ? "text" : "password"}
              placeholder={t("confirm.placeholder")}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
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
      </form>
    </div>
  );
}
