import { FiGrid } from "react-icons/fi";
import { getTranslations } from "next-intl/server";
import { getCategories } from "@/lib/api/categories";
import CategoryCard from "@/components/shared/CategoryCard";

export const metadata = {
  title: "Categories — Hirfaah",
  description: "Browse all handmade product categories on Hirfaah.",
};

export default async function CategoriesPage() {
  const t = await getTranslations("categoriesPage");
  let allCategories = [];
  let fetchError = false;

  try {
    const data = await getCategories({ cache: "no-store" });
    allCategories = data?.categories || [];
  } catch {
    fetchError = true;
  }

  const activeCategories = allCategories.filter((c) => c.isActive);

  const rootCategories = activeCategories.filter((c) => !c.parent);

  const childCountMap = {};
  activeCategories.forEach((c) => {
    const parentId = c.parent?._id ?? (typeof c.parent === "string" ? c.parent : null);
    if (parentId) childCountMap[parentId] = (childCountMap[parentId] || 0) + 1;
  });

  const subcategoriesOf = {};
  activeCategories.forEach((c) => {
    const parentId = c.parent?._id ?? (typeof c.parent === "string" ? c.parent : null);
    if (parentId) {
      if (!subcategoriesOf[parentId]) subcategoriesOf[parentId] = [];
      subcategoriesOf[parentId].push(c);
    }
  });

  return (
    <main className="min-h-screen bg-bg">
      {/* Hero */}
      <section className="border-b border-border bg-white px-4 py-12">
        <div className="mx-auto max-w-6xl">
          <h1 className="text-3xl font-semibold text-text">{t("hero.title")}</h1>
          <p className="mt-2 text-sm text-muted">{t("hero.subtitle")}</p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        {fetchError ? (
          <div className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {t("fetchError")}
          </div>
        ) : rootCategories.length === 0 ? (
          <div className="flex flex-col items-center gap-4 border border-border bg-white px-4 py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center bg-primary/10">
              <FiGrid size={28} className="text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-text">{t("empty.title")}</h2>
              <p className="mt-1 text-sm text-muted">{t("empty.description")}</p>
            </div>
          </div>
        ) : (
          <>
            <p className="mb-6 text-sm text-muted">
              {t("count", { count: rootCategories.length })}
            </p>

            <div className="grid grid-cols-4 gap-2 sm:gap-4 lg:gap-6">
              {rootCategories.map((category) => (
                <CategoryCard
                  key={category._id}
                  category={category}
                  childCount={childCountMap[category._id] || 0}
                  subcategories={subcategoriesOf[category._id] || []}
                />
              ))}
            </div>
          </>
        )}
      </section>
    </main>
  );
}

