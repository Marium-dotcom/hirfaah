"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { FiEdit2 } from "react-icons/fi";
import { deleteMyProduct, getMyProducts } from "@/lib/api/products";
import ConfirmModal from "@/components/ui/ConfirmModal";

export default function ProductsList() {
  const t = useTranslations("sellerProductsList");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pendingId, setPendingId] = useState(null);
  const [productToDelete, setProductToDelete] = useState(null);

  const fetchProducts = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getMyProducts();
      setProducts(data.products || []);
    } catch (err) {
      setError(err.message || t("errors.fetchFailed"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDeleteConfirm = async () => {
    if (!productToDelete) return;

    const productId = productToDelete._id;

    setPendingId(productId);
    setMessage("");
    setError("");

    try {
      await deleteMyProduct(productId);

      setProducts((prev) => prev.filter((product) => product._id !== productId));
      setMessage(t("success.deleted"));
    } catch (err) {
      setError(err.message || t("errors.deleteFailed"));
    } finally {
      setPendingId(null);
      setProductToDelete(null);
    }
  };

  const renderStatus = (product) =>
    !product.isAccepted
      ? t("status.pending")
      : product.isActive
        ? t("status.active")
        : t("status.inactive");

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-text">{t("title")}</h1>
          <p className="mt-2 text-sm text-muted">{t("subtitle")}</p>
        </div>

        <Link
          href="/seller/products/add"
          className="border border-primary bg-primary px-4 py-2 text-sm font-medium text-text transition hover:opacity-90"
        >
          {t("addProduct")}
        </Link>
      </div>

      {message && (
        <p className="mb-4 border border-primary bg-primary/10 px-3 py-2 text-sm text-text">
          {message}
        </p>
      )}

      {error && (
        <p className="mb-4 border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-sm text-muted">{t("loading")}</p>
      ) : products.length === 0 ? (
        <p className="text-sm text-muted">{t("empty")}</p>
      ) : (
        <>
          {/* Mobile: product cards */}
          <div className="space-y-4 md:hidden">
            {products.map((product) => {
              const isPending = pendingId === product._id;

              return (
                <div key={product._id} className="border border-border bg-white p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-text">{product.name}</p>
                      <p className="text-xs text-muted">{product.slug}</p>
                    </div>
                    <span className="text-xs text-muted">{renderStatus(product)}</span>
                  </div>

                  <p className="mt-3 text-sm text-muted">
                    {product.category?.name || t("noCategory")}
                  </p>

                  <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <p className="text-xs text-muted">{t("table.price")}</p>
                      <p className="text-text">{product.price}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted">{t("table.stock")}</p>
                      <p className="text-text">{product.stock}</p>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <Link
                      href={`/seller/products/${product._id}/edit`}
                      className="flex flex-1 items-center justify-center gap-1 border border-border px-3 py-1.5 text-xs font-medium text-muted transition hover:border-primary hover:text-text"
                    >
                      <FiEdit2 size={12} />
                      {t("edit")}
                    </Link>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => setProductToDelete(product)}
                      className="flex-1 border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {t("delete")}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop: table */}
          <div className="max-sm:hidden sm:hidden overflow-x-auto border border-border bg-white md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-bg text-text">
                <tr>
                  <th className="px-4 py-3 font-medium">{t("table.name")}</th>
                  <th className="px-4 py-3 font-medium">{t("table.category")}</th>
                  <th className="px-4 py-3 font-medium">{t("table.price")}</th>
                  <th className="px-4 py-3 font-medium">{t("table.stock")}</th>
                  <th className="px-4 py-3 font-medium">{t("table.status")}</th>
                  <th className="px-4 py-3 font-medium">{t("table.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => {
                  const isPending = pendingId === product._id;

                  return (
                    <tr key={product._id} className="border-b border-border">
                      <td className="px-4 py-3 text-text">
                        {product.name}
                        <div className="text-xs text-muted">{product.slug}</div>
                      </td>
                      <td className="px-4 py-3 text-muted">
                        {product.category?.name || t("noCategory")}
                      </td>
                      <td className="px-4 py-3 text-muted">{product.price}</td>
                      <td className="px-4 py-3 text-muted">{product.stock}</td>
                      <td className="px-4 py-3 text-muted">{renderStatus(product)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/seller/products/${product._id}/edit`}
                            className="flex items-center gap-1 border border-border px-3 py-1.5 text-xs font-medium text-muted transition hover:border-primary hover:text-text"
                          >
                            <FiEdit2 size={12} />
                            {t("edit")}
                          </Link>
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => setProductToDelete(product)}
                            className="border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {t("delete")}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      <ConfirmModal
        open={Boolean(productToDelete)}
        title={t("deleteModal.title")}
        description={
          productToDelete
            ? t("deleteModal.description", { name: productToDelete.name })
            : ""
        }
        confirmLabel={pendingId === productToDelete?._id ? t("deleting") : t("delete")}
        loading={pendingId === productToDelete?._id}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setProductToDelete(null)}
      />
    </div>
  );
}
