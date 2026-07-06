"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { FiHeart, FiMail, FiPauseCircle } from "react-icons/fi";
import { getCurrentUser } from "@/lib/api/auth";
import { getMyStore } from "@/lib/api/stores";
import { ApiError } from "@/lib/api/client";
import SellerSidebar from "@/components/seller/SellerSidebar";

export default function SellerShell({ children }) {
  const t = useTranslations("sellerShell");
  const [user, setUser] = useState(null);
  const [store, setStore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchUser = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await getCurrentUser();
        setUser(data.user);

        try {
          const storeData = await getMyStore();
          setStore(storeData.store);
        } catch (err) {
          // No store yet is a normal state, not an error.
          if (!(err instanceof ApiError && err.status === 404)) {
            throw err;
          }
        }
      } catch (err) {
        setError(err.message || t("loadError"));
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [t]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-bg px-4">
        <p className="text-sm text-muted">{t("loading")}</p>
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

  if (store && store.status === "rejected") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-bg px-4 py-10">
        <div className="mx-auto max-w-md border border-border bg-white p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center border border-primary/30 bg-primary/10">
            <FiMail size={24} className="text-secondary" />
          </div>

          <h1 className="mt-5 text-xl font-semibold text-text">
            {t("rejected.title", {
              name: user?.name?.split(" ")[0] || t("friend"),
            })}
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-muted">
            {t("rejected.description")}
          </p>
        </div>
      </main>
    );
  }

  if (store && store.status === "suspended") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-bg px-4 py-10">
        <div className="mx-auto max-w-md border border-border bg-white p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center border border-primary/30 bg-primary/10">
            <FiPauseCircle size={24} className="text-secondary" />
          </div>

          <h1 className="mt-5 text-xl font-semibold text-text">
            {t("suspended.title", {
              name: user?.name?.split(" ")[0] || t("friend"),
            })}
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-muted">
            {t("suspended.description")}
          </p>
        </div>
      </main>
    );
  }

  // pending


  if (user && !user.isAccepted) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-bg px-4 py-10">
        <div className="mx-auto max-w-md border border-border bg-white p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center border border-primary/30 bg-primary/10">
            <FiHeart size={24} className="text-secondary" />
          </div>

          <h1 className="mt-5 text-xl font-semibold text-text">
            {t("pending.title", {
              name: user.name?.split(" ")[0] || t("friend"),
            })}
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-muted">
            {t("pending.description")}
          </p>

          <p className="mt-3 text-sm leading-relaxed text-muted">
            {t("pending.applyNote")}{" "}
            <Link href="/become-a-seller" className="font-medium text-secondary underline">
              {t("pending.applyLink")}
            </Link>
          </p>
        </div>
      </main>
    );
  }

  return (
    <div className="flex min-h-screen bg-bg">
      <SellerSidebar />
      <main className="flex-1 px-4 py-10">{children}</main>
    </div>
  );
}
