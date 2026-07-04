import Link from "next/link";
import { FiSearch } from "react-icons/fi";
import { getLocale, getTranslations } from "next-intl/server";
import { getProducts } from "@/lib/api/products";
import ProductCard from "@/components/products/ProductCard";

const PAGE_SIZE = 24;

export async function generateMetadata({ searchParams }) {
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.trim() : "";

  return {
    title: query ? `${query} - Hirfaah` : "Search - Hirfaah",
  };
}

export default async function SearchPage({ searchParams }) {
  const { q, page } = await searchParams;
  const query = typeof q === "string" ? q.trim() : "";
  const currentPage = Math.max(Number(page) || 1, 1);
  const locale = await getLocale();
  const t = await getTranslations("search");

  const productsData = query
    ? await getProducts(
        { search: query, limit: PAGE_SIZE, page: currentPage },
        { cache: "no-store" }
      ).catch(() => null)
    : null;

  const products = productsData?.products || [];
  const total = productsData?.total ?? products.length;
  const totalPages = productsData?.pages ?? 1;

  const pageHref = (pageNum) =>
    `/search?q=${encodeURIComponent(query)}${pageNum > 1 ? `&page=${pageNum}` : ""}`;

  return (
    <main className="min-h-screen bg-bg">
      <section className="border-b border-border bg-white px-4 py-8">
        <div className="mx-auto max-w-6xl">
          <h1 className="text-3xl font-semibold text-text">
            {query ? t("title", { query }) : t("prompt.title")}
          </h1>
          {query && (
            <p className="mt-1 text-sm text-muted">
              {t("results", {
                count: new Intl.NumberFormat(locale).format(total),
              })}
            </p>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-8">
        {!query ? (
          <div className="flex flex-col items-center gap-4 border border-border bg-white px-4 py-20 text-center">
            <div className="flex h-14 w-14 items-center justify-center bg-primary/10">
              <FiSearch size={24} className="text-primary" />
            </div>
            <div>
              <p className="font-semibold text-text">{t("prompt.title")}</p>
              <p className="mt-1 text-sm text-muted">{t("prompt.description")}</p>
            </div>
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center gap-4 border border-border bg-white px-4 py-20 text-center">
            <div className="flex h-14 w-14 items-center justify-center bg-primary/10">
              <FiSearch size={24} className="text-primary" />
            </div>
            <div>
              <p className="font-semibold text-text">{t("empty.title")}</p>
              <p className="mt-1 text-sm text-muted">{t("empty.description")}</p>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>

            {totalPages > 1 && (
              <nav className="mt-10 flex items-center justify-center gap-4">
                {currentPage > 1 ? (
                  <Link
                    href={pageHref(currentPage - 1)}
                    className="border border-border bg-white px-4 py-2 text-sm font-medium text-text transition hover:border-primary hover:text-primary"
                  >
                    {t("pagination.prev")}
                  </Link>
                ) : (
                  <span className="border border-border bg-white px-4 py-2 text-sm font-medium text-muted/50">
                    {t("pagination.prev")}
                  </span>
                )}

                <span className="text-sm text-muted">
                  {t("pagination.pageOf", {
                    page: new Intl.NumberFormat(locale).format(currentPage),
                    pages: new Intl.NumberFormat(locale).format(totalPages),
                  })}
                </span>

                {currentPage < totalPages ? (
                  <Link
                    href={pageHref(currentPage + 1)}
                    className="border border-border bg-white px-4 py-2 text-sm font-medium text-text transition hover:border-primary hover:text-primary"
                  >
                    {t("pagination.next")}
                  </Link>
                ) : (
                  <span className="border border-border bg-white px-4 py-2 text-sm font-medium text-muted/50">
                    {t("pagination.next")}
                  </span>
                )}
              </nav>
            )}
          </>
        )}
      </div>
    </main>
  );
}
