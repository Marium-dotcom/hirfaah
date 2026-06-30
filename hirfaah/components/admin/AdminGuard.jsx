"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getCurrentUser } from "@/lib/api/auth";

export default function AdminGuard({ children }) {
  const router = useRouter();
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
        <p className="text-sm text-muted">Loading...</p>
      </main>
    );
  }

  return children;
}
