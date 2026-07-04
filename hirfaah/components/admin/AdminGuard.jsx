"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { getCurrentUser } from "@/lib/api/auth";

export default function AdminGuard({ children }) {
  const router = useRouter();
  const t = useTranslations("adminDashboard.guard");
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let isMounted = true;

    const verifyAdmin = async () => {
      try {
        const data = await getCurrentUser();

        if (!isMounted) return;

        if (data.user?.role !== "admin") {
          router.replace("/");
          return;
        }

        setStatus("authorized");
      } catch {
        if (!isMounted) return;

        router.replace("/login");
      }
    };

    verifyAdmin();

    return () => {
      isMounted = false;
    };
  }, [router]);

  if (status !== "authorized") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-bg px-4">
        <p className="text-sm text-muted">{t("loading")}</p>
      </main>
    );
  }

  return children;
}
