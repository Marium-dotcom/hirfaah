"use client";

import { useState } from "react";
import { FiLock, FiEye, FiEyeOff } from "react-icons/fi";
import { changePassword } from "@/lib/api/auth";

export default function ChangePasswordForm() {
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setSuccess("");
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess("");
    setError("");

    if (form.newPassword.length < 6) {
      setError("New password must be at least 6 characters");
      return;
    }

    if (form.newPassword !== form.confirm) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const data = await changePassword(form.currentPassword, form.newPassword);
      setSuccess(data.message || "Password updated successfully");
      setForm({ currentPassword: "", newPassword: "", confirm: "" });
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md border border-border bg-white p-6">
      <h2 className="mb-1 text-lg font-semibold text-text">Change password</h2>
      <p className="mb-6 text-sm text-muted">Choose a new password for your account.</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="currentPassword" className="mb-1.5 block text-sm font-medium text-text">
            Current password
          </label>
          <div className="flex items-center border border-border px-3">
            <FiLock className="mr-2 shrink-0 text-muted" size={16} />
            <input
              id="currentPassword"
              name="currentPassword"
              type={showCurrent ? "text" : "password"}
              value={form.currentPassword}
              onChange={handleChange}
              required
              placeholder="Enter current password"
              className="w-full py-2.5 text-sm text-text outline-none"
            />
            <button type="button" onClick={() => setShowCurrent((p) => !p)} className="text-muted">
              {showCurrent ? <FiEyeOff size={16} /> : <FiEye size={16} />}
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="newPassword" className="mb-1.5 block text-sm font-medium text-text">
            New password
          </label>
          <div className="flex items-center border border-border px-3">
            <FiLock className="mr-2 shrink-0 text-muted" size={16} />
            <input
              id="newPassword"
              name="newPassword"
              type={showNew ? "text" : "password"}
              value={form.newPassword}
              onChange={handleChange}
              required
              placeholder="At least 6 characters"
              className="w-full py-2.5 text-sm text-text outline-none"
            />
            <button type="button" onClick={() => setShowNew((p) => !p)} className="text-muted">
              {showNew ? <FiEyeOff size={16} /> : <FiEye size={16} />}
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="confirm" className="mb-1.5 block text-sm font-medium text-text">
            Confirm new password
          </label>
          <div className="flex items-center border border-border px-3">
            <FiLock className="mr-2 shrink-0 text-muted" size={16} />
            <input
              id="confirm"
              name="confirm"
              type={showNew ? "text" : "password"}
              value={form.confirm}
              onChange={handleChange}
              required
              placeholder="Repeat new password"
              className="w-full py-2.5 text-sm text-text outline-none"
            />
          </div>
        </div>

        {success && (
          <p className="border border-green-300 bg-green-50 px-3 py-2 text-sm text-green-700">
            {success}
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
          className="w-full border border-black bg-black px-4 py-2.5 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading ? "Updating..." : "Update password"}
        </button>
      </form>
    </div>
  );
}
