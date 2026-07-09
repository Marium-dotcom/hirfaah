import { Suspense } from "react";
import ReviewForm from "@/components/reviews/ReviewForm";

export default function ReviewPage() {
  return (
    <main className="min-h-screen bg-bg px-4 py-10">
      <Suspense fallback={null}>
        <ReviewForm />
      </Suspense>
    </main>
  );
}
