"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { FiUser, FiMail, FiLock, FiEye, FiEyeOff } from "react-icons/fi";
import { registerUser } from "@/lib/api/auth";

export default function RegisterForm() {
  const t = useTranslations("auth.register");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "user",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      await registerUser(formData);

      setMessage(t("success"));
      setFormData({
        name: "",
        email: "",
        password: "",
        role: "user",
      });
    } catch (err) {
      setError(err.message || t("errors.generic"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md border border-gray-200 bg-white p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-gray-900">{t("title")}</h2>
        <p className="mt-2 text-sm text-gray-600">{t("subtitle")}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="name"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            {t("name.label")}
          </label>
          <div className="flex items-center border border-gray-300 px-3">
            <FiUser className="me-2 text-gray-500" size={18} />
            <input
              id="name"
              name="name"
              type="text"
              placeholder={t("name.placeholder")}
              value={formData.name}
              onChange={handleChange}
              className="w-full py-3 text-sm text-gray-900 outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            {t("email.label")}
          </label>
          <div className="flex items-center border border-gray-300 px-3">
            <FiMail className="me-2 text-gray-500" size={18} />
            <input
              id="email"
              name="email"
              type="email"
              placeholder={t("email.placeholder")}
              value={formData.email}
              onChange={handleChange}
              className="w-full py-3 text-sm text-gray-900 outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            {t("password.label")}
          </label>
          <div className="flex items-center border border-gray-300 px-3">
            <FiLock className="me-2 text-gray-500" size={18} />
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder={t("password.placeholder")}
              value={formData.password}
              onChange={handleChange}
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

        {/* <div>
          <label
            htmlFor="role"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            {t("role.label")}
          </label>
          <select
            id="role"
            name="role"
            value={formData.role}
            onChange={handleChange}
            className="w-full border border-gray-300 px-3 py-3 text-sm text-gray-900 outline-none"
          >
            <option value="user">{t("role.user")}</option>
            <option value="seller">{t("role.seller")}</option>
          </select>
        </div> */}

        {message && (
          <p className="border border-green-300 bg-green-50 px-3 py-2 text-sm text-green-700">
            {message}
          </p>
        )}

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
          {t("haveAccount")}{" "}
          <a href="/login" className="font-medium text-black underline">
            {t("loginLink")}
          </a>
        </p>
      </form>
    </div>
  );
}
