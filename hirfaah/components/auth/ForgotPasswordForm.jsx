"use client";

import { useState } from "react";
import { FiMail } from "react-icons/fi";
import { forgotPassword } from "@/lib/api/auth";

export default function ForgotPasswordForm() {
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
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="mx-auto w-full max-w-md border border-gray-200 bg-white p-6">
        <div className="mb-4">
          <h2 className="text-2xl font-semibold text-gray-900">Check your email</h2>
        </div>
        <p className="text-sm text-gray-600">
          If an account with <span className="font-medium">{email}</span> exists, a reset link has been sent. Check your inbox — it expires in 1 hour.
        </p>
        <a
          href="/login"
          className="mt-6 block text-center text-sm font-medium text-black underline"
        >
          Back to sign in
        </a>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-md border border-gray-200 bg-white p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-gray-900">Forgot password?</h2>
        <p className="mt-2 text-sm text-gray-600">
          Enter your email and we&apos;ll send you a reset link.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-medium text-gray-700">
            Email
          </label>
          <div className="flex items-center border border-gray-300 px-3">
            <FiMail className="mr-2 text-gray-500" size={18} />
            <input
              id="email"
              name="email"
              type="email"
              placeholder="Enter your email"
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
          {loading ? "Sending..." : "Send reset link"}
        </button>

        <p className="text-center text-sm text-gray-600">
          Remember your password?{" "}
          <a href="/login" className="font-medium text-black underline">
            Sign in
          </a>
        </p>
      </form>
    </div>
  );
}
