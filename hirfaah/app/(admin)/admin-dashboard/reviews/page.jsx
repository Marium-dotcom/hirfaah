import ReviewsList from "@/components/admin/reviews/ReviewsList";

export default function AdminReviewsPage() {
  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <ReviewsList />
      </div>
    </main>
  );
}
