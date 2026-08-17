import FinanceOverview from "@/components/admin/finance/FinanceOverview";

export default function AdminFinancePage() {
  return (
    <main className="min-h-screen bg-bg px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <FinanceOverview />
      </div>
    </main>
  );
}
