import ChangePasswordForm from "@/components/settings/ChangePasswordForm";

export default function SellerSettingsPage() {
  return (
    <div className="p-8">
      <h1 className="mb-6 text-2xl font-semibold text-text">Settings</h1>
      <ChangePasswordForm />
    </div>
  );
}
