import { getCategoryBySlug } from "@/lib/api/categories";

export default async function CategoryDetailsPage({ params }) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug, { cache: "no-store" });

  if (!category) {
    return (
      <main className="min-h-screen bg-bg px-4 py-10">
        <div className="mx-auto max-w-5xl border border-border bg-white p-6">
          <h1 className="text-2xl font-semibold text-text">
            Category not found
          </h1>
          <p className="mt-2 text-sm text-muted">
            The category you are looking for does not exist.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-bg px-4 py-10">
      <div className="mx-auto max-w-5xl overflow-hidden border border-border bg-white">
        {category.image ? (
          <div className="h-64 w-full overflow-hidden bg-primary/10">
            <img
              src={category.image}
              alt={category.name}
              className="h-full w-full object-cover"
            />
          </div>
        ) : (
          <div className="flex h-64 w-full items-center justify-center bg-primary/10 text-text">
            <span className="text-lg font-medium">{category.name}</span>
          </div>
        )}

        <div className="p-6">
          <h1 className="text-3xl font-semibold text-text">{category.name}</h1>

          <p className="mt-3 text-sm text-muted">
            Slug: {category.slug}
          </p>

          <p className="mt-2 text-sm text-muted">
            Status: {category.isActive ? "Active" : "Inactive"}
          </p>

          {category.parent && (
            <p className="mt-2 text-sm text-muted">
              Parent: {category.parent.name || "Parent category"}
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
