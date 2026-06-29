import CreateCategoryForm from "@/components/admin/categories/CreateCategoryForm";

export default function CreateCategoryPage() {
  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <CreateCategoryForm />
      </div>
    </main>
  );
}