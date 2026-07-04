"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { getProductsByStore, updateProductStatus } from "@/lib/api/products";
import ProductDetailsModal from "@/components/admin/products/ProductDetailsModal";
import AdminEditProductModal from "@/components/admin/products/AdminEditProductModal";

export default function StoreProductsList({ storeId }) {
  const t = useTranslations("adminDashboard.storeProducts");

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pendingId, setPendingId] = useState(null);
  const [viewingProduct, setViewingProduct] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await getProductsByStore(storeId);
        setProducts(data.products || []);
      } catch (err) {
        setError(err.message || "Failed to fetch products");
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [storeId]);

  const handleToggle = async (productId, field, value) => {
    setPendingId(productId);
    setMessage("");
    setError("");
    try {
      const data = await updateProductStatus(productId, { [field]: value });
      setProducts((prev) =>
        prev.map((p) => (p._id === productId ? data.product : p))
      );
      setMessage(data.message || "Product updated");
    } catch (err) {
      setError(err.message || "Failed to update product");
    } finally {
      setPendingId(null);
    }
  };

  const handleSaved = (updatedProduct) => {
    setProducts((prev) =>
      prev.map((p) => (p._id === updatedProduct._id ? updatedProduct : p))
    );
    setEditingProduct(null);
    setMessage(t("updatedSuccess"));
  };

  return (
    <div className="mt-8 w-full max-w-5xl border border-border bg-bg p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-text">{t("title")}</h2>
        <p className="mt-2 text-sm text-muted">{t("subtitle")}</p>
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
        <div className="overflow-x-auto border border-border bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-bg text-text">
              <tr>
                <th className="px-4 py-3 font-medium">{t("colName")}</th>
                <th className="px-4 py-3 font-medium">{t("colCategory")}</th>
                <th className="px-4 py-3 font-medium">{t("colPrice")}</th>
                <th className="px-4 py-3 font-medium">{t("colStock")}</th>
                <th className="px-4 py-3 font-medium text-center">{t("colActive")}</th>
                <th className="px-4 py-3 font-medium text-center">{t("colAccepted")}</th>
                <th className="px-4 py-3 font-medium text-center">{t("colFeatured")}</th>
                <th className="px-4 py-3 font-medium">{t("colActions")}</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => {
                const isPending = pendingId === product._id;

                return (
                  <tr key={product._id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3 text-text">
                      {product.name}
                      <div className="text-xs text-muted">{product.slug}</div>
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {product.category?.name || "—"}
                    </td>
                    <td className="px-4 py-3 text-muted">{product.price} EGP</td>
                    <td className="px-4 py-3 text-muted">{product.stock}</td>

                    {["isActive", "isAccepted", "isFeatured"].map((field) => (
                      <td key={field} className="px-4 py-3 text-center">
                        <input
                          type="checkbox"
                          checked={product[field]}
                          disabled={isPending}
                          onChange={(e) => handleToggle(product._id, field, e.target.checked)}
                          className="h-4 w-4 accent-primary disabled:opacity-60"
                        />
                      </td>
                    ))}

                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingProduct(product)}
                          className="border border-border bg-white px-3 py-1.5 text-xs font-medium text-text transition hover:border-primary hover:text-primary"
                        >
                          {t("edit")}
                        </button>
                        <button
                          type="button"
                          onClick={() => setViewingProduct(product)}
                          className="border border-border bg-white px-3 py-1.5 text-xs font-medium text-muted transition hover:bg-bg"
                        >
                          {t("view")}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <ProductDetailsModal
        product={viewingProduct}
        onClose={() => setViewingProduct(null)}
      />

      {editingProduct && (
        <AdminEditProductModal
          product={editingProduct}
          onClose={() => setEditingProduct(null)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
