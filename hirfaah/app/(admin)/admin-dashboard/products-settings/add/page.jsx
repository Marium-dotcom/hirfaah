import CreateProductForm from "@/components/admin/products/CreateProductForm";

export default function CreateProductPage() {
  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <CreateProductForm />
      </div>
    </main>
  );
}