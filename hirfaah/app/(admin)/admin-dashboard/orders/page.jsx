import OrdersList from "@/components/admin/orders/OrdersList";

export default function AdminOrdersPage() {
  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <OrdersList />
      </div>
    </main>
  );
}
