"use client";

import { useEffect, useState } from "react";
import { getProductsByStore, updateProductStatus } from "@/lib/api/products";
import ProductDetailsModal from "@/components/admin/products/ProductDetailsModal";

export default function StoreProductsList({ storeId }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pendingId, setPendingId] = useState(null);
  const [viewingProduct, setViewingProduct] = useState(null);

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
        prev.map((product) =>
          product._id === productId ? data.product : product
        )
      );
      setMessage(data.message || "Product updated");
    } catch (err) {
      setError(err.message || "Failed to update product");
    } finally {
      setPendingId(null);
    }
  };

  return (
    <div className="mt-8 w-full max-w-3xl border border-border bg-bg p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-text">Products</h2>
        <p className="mt-2 text-sm text-muted">
          Review this store&apos;s products and accept or reject them.
        </p>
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
        <p className="text-sm text-muted">Loading products...</p>
      ) : products.length === 0 ? (
        <p className="text-sm text-muted">This store has no products.</p>
      ) : (
        <div className="overflow-x-auto border border-border bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-bg text-text">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Stock</th>
                <th className="px-4 py-3 font-medium">Active</th>
                <th className="px-4 py-3 font-medium">Accepted</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => {
                const isPending = pendingId === product._id;

                return (
                  <tr key={product._id} className="border-b border-border">
                    <td className="px-4 py-3 text-text">
                      {product.name}
                      <div className="text-xs text-muted">
                        {product.slug}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {product.category?.name || "—"}
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {product.price}
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {product.stock}
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={product.isActive}
                        disabled={isPending}
                        onChange={(e) =>
                          handleToggle(
                            product._id,
                            "isActive",
                            e.target.checked
                          )
                        }
                        className="h-4 w-4 accent-primary disabled:opacity-60"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={product.isAccepted}
                        disabled={isPending}
                        onChange={(e) =>
                          handleToggle(
                            product._id,
                            "isAccepted",
                            e.target.checked
                          )
                        }
                        className="h-4 w-4 accent-primary disabled:opacity-60"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => setViewingProduct(product)}
                        className="border border-border bg-white px-3 py-1.5 text-xs font-medium text-text transition hover:bg-bg"
                      >
                        View
                      </button>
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
    </div>
  );
}
