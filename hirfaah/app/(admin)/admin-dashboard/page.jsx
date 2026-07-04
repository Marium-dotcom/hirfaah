import { getTranslations } from "next-intl/server";

export default async function AdminDashboard() {
  const t = await getTranslations("adminDashboard.page");

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 text-black">
      {t("title")}
    </main>
  );
}
