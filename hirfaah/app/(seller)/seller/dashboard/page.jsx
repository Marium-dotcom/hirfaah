"use client";

import { useTranslations } from "next-intl";

export default function SellerDashboard() {
  const t = useTranslations("sellerDashboard");

  return (
    <div>
      <h1 className="text-2xl font-semibold text-text">{t("welcome")}</h1>
      <p className="mt-2 text-sm text-muted">{t("intro")}</p>
    </div>
  );
}
