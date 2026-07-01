import Link from "next/link";
import { FiChevronRight, FiShoppingBag } from "react-icons/fi";
import { getCategoryBySlug, getCategories } from "@/lib/api/categories";
import { getProducts } from "@/lib/api/products";
import SubcategoryStrip from "@/components/categories/SubcategoryStrip";
import ProductCard from "@/components/products/ProductCard";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug, { cache: "no-store" });
  return {
    title: category ? `${category.name} — Hirfaah` : "Category not found",
  };
}

export default async function CategoryDetailsPage({ params }) {
  const { slug } = await params;

  const category = await getCategoryBySlug(slug, { cache: "no-store" });

  if (!category) {
    return (
      <main className="min-h-screen bg-bg px-4 py-10">
        <div className="mx-auto max-w-6xl border border-border bg-white p-6">
          <h1 className="text-2xl font-semibold text-text">Category not found</h1>
          <p className="mt-2 text-sm text-muted">
            The category you are looking for does not exist.
          </p>
        </div>
      </main>
    );
  }

  const [allCategoriesData, productsData] = await Promise.all([
    getCategories({ cache: "no-store" }).catch(() => null),
    getProducts({ category: category._id, limit: 60 }, { cache: "no-store" }).catch(() => null),
  ]);

  const allCategories = allCategoriesData?.categories || [];

  const subcategories = allCategories.filter((c) => {
    const parentId = c.parent?._id ?? c.parent;
    return c.isActive && String(parentId) === String(category._id);
  });

  // Fetch products from subcategories if any, then merge + shuffle
  let products = (productsData?.products || []).filter((p) => p.isActive);

  if (subcategories.length > 0) {
    const subcategoryIds = subcategories.map((s) => s._id).join(",");
    const subProductsData = await getProducts(
      { categories: subcategoryIds, limit: 60 },
      { cache: "no-store" }
    ).catch(() => null);

    const subProducts = (subProductsData?.products || []).filter((p) => p.isActive);

    // Merge and deduplicate by _id
    const seen = new Set(products.map((p) => String(p._id)));
    for (const p of subProducts) {
      if (!seen.has(String(p._id))) {
        seen.add(String(p._id));
        products.push(p);
      }
    }

    // Shuffle for a mixed feel
    for (let i = products.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [products[i], products[j]] = [products[j], products[i]];
    }
  }

  return (
    <main className="min-h-screen bg-bg">
      {/* Header */}
      <section className="border-b border-border bg-white px-4 py-8">
        <div className="mx-auto max-w-6xl">
          {/* Breadcrumb */}
          <nav className="mb-3 flex items-center gap-1 text-xs text-muted">
            <Link href="/categories" className="hover:text-primary transition-colors">
              Categories
            </Link>
            {category.parent && (
              <>
                <FiChevronRight size={11} />
                <Link
                  href={`/categories/${category.parent.slug}`}
                  className="hover:text-primary transition-colors"
                >
                  {category.parent.name}
                </Link>
              </>
            )}
            <FiChevronRight size={11} />
            <span className="text-text">{category.name}</span>
          </nav>
          <h1 className="text-3xl font-semibold text-text">{category.name}</h1>
          {products.length > 0 && (
            <p className="mt-1 text-sm text-muted">{products.length.toLocaleString()} results</p>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-8 space-y-10">
        {/* Subcategory horizontal scroll strip */}
        <SubcategoryStrip subcategories={subcategories} />

        {/* Divider between subcategories and products */}
        {subcategories.length > 0 && products.length > 0 && (
          <hr className="border-border" />
        )}

        {/* Products */}
        {products.length === 0 ? (
          <div className="flex flex-col items-center gap-4 border border-border bg-white px-4 py-20 text-center">
            <div className="flex h-14 w-14 items-center justify-center bg-primary/10">
              <FiShoppingBag size={24} className="text-primary" />
            </div>
            <div>
              <p className="font-semibold text-text">No products yet</p>
              <p className="mt-1 text-sm text-muted">Check back soon for new arrivals.</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
