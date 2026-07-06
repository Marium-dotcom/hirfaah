import { getTranslations } from "next-intl/server";
import DashboardInsights from "@/components/admin/DashboardInsights";

export default async function AdminDashboard() {
  const t = await getTranslations("adminDashboard.page");

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <h1 className="mb-6 text-2xl font-semibold text-text">{t("title")}</h1>
        <DashboardInsights />
      </div>
    </main>
  );
}
