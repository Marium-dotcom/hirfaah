import { getTranslations } from "next-intl/server";
import ChangePasswordForm from "@/components/settings/ChangePasswordForm";

export default async function AdminSettingsPage() {
  const t = await getTranslations("adminDashboard.settings");

  return (
    <div className="p-8">
      <h1 className="mb-6 text-2xl font-semibold text-text">{t("title")}</h1>
      <ChangePasswordForm />
    </div>
  );
}
