import EditStoreForm from "@/components/admin/stores/EditStoreForm";
import StoreProductsList from "@/components/admin/stores/StoreProductsList";

export default async function EditStorePage({ params }) {
  const { id } = await params;

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <EditStoreForm storeId={id} />
        <StoreProductsList storeId={id} />
      </div>
    </main>
  );
}
