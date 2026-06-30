"use client";

import { useEffect, useState } from "react";
import { FiHeart } from "react-icons/fi";
import { getCurrentUser } from "@/lib/api/auth";
import SellerSidebar from "@/components/seller/SellerSidebar";

export default function SellerShell({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchUser = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await getCurrentUser();
        setUser(data.user);
      } catch (err) {
        setError(err.message || "Failed to load your account");
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-bg px-4">
        <p className="text-sm text-muted">Loading your dashboard...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-bg px-4">
        <p className="border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      </main>
    );
  }

  if (user && !user.isAccepted) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-bg px-4 py-10">
        <div className="mx-auto max-w-md border border-border bg-white p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center border border-primary/30 bg-primary/10">
            <FiHeart size={24} className="text-secondary" />
          </div>

          <h1 className="mt-5 text-xl font-semibold text-text">
            Thank you for applying, {user.name?.split(" ")[0] || "friend"}!
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-muted">
            Our team is reviewing your application with care. This usually
            doesn&apos;t take long — we just want to make sure every seller on
            Hirfaah is a genuine Egyptian artisan. We&apos;ll let you know the
            moment you&apos;re approved. Thank you for your patience! 🌿
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen flex-col bg-bg sm:flex-row">
      <SellerSidebar />
      <div className="flex-1 px-4 py-10">{children}</div>
    </main>
  );
}
