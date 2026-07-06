"use client";

import { useTranslations } from "next-intl";
import DashboardInsights from "@/components/seller/DashboardInsights";

export default function SellerDashboard() {
  const t = useTranslations("sellerDashboard");

  return (
    <div>
      <h1 className="text-2xl font-semibold text-text">{t("welcome")}</h1>
      <p className="mt-2 text-sm text-muted">{t("intro")}</p>

      <DashboardInsights />
    </div>
  );
}
