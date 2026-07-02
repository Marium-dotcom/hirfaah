import { getTranslations } from "next-intl/server";
import { getCategories } from "@/lib/api/categories";
import CategoryCard from "@/components/shared/CategoryCard";

export default async function HomeCategories() {
  const t = await getTranslations("categories");

  let categories = [];
  let error = "";

  try {
    const data = await getCategories();
    categories = data?.categories || [];
  } catch (err) {
    error = err.message || "Something went wrong while fetching categories";
  }

  if (error) {
    return (
      <section className="bg-bg py-10">
        <div className="mx-auto max-w-6xl px-4">
          <div className="border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        </div>
      </section>
    );
  }

  const rootCategories = categories.filter(
    (category) => !category.parent && category.isActive
  );

  const childCountMap = {};
  categories.forEach((category) => {
    if (category.parent?._id) {
      childCountMap[category.parent._id] = (childCountMap[category.parent._id] || 0) + 1;
    } else if (typeof category.parent === "string") {
      childCountMap[category.parent] = (childCountMap[category.parent] || 0) + 1;
    }
  });

  return (
    <section id="categories" className="bg-bg py-10">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-text">{t("title")}</h2>
          <p className="mt-2 text-sm text-muted">{t("subtitle")}</p>
        </div>

        {rootCategories.length === 0 ? (
          <div className="border border-border bg-white px-4 py-6 text-sm text-muted">
            {t("empty")}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {rootCategories.map((category) => (
              <CategoryCard
                key={category._id}
                category={category}
                childCount={childCountMap[category._id] || 0}
                subcategories={[]}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
