import CategoriesList from "@/components/admin/categories/CategoriesList";

export default function CategoriesSettingsPage() {
  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <CategoriesList />
      </div>
    </main>
  );
}
