"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FiEdit2 } from "react-icons/fi";
import { deleteMyProduct, getMyProducts } from "@/lib/api/products";
import ConfirmModal from "@/components/ui/ConfirmModal";

export default function ProductsList() {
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
      setError(err.message || "Failed to fetch products");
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
      setMessage("Product deleted successfully");
    } catch (err) {
      setError(err.message || "Failed to delete product");
    } finally {
      setPendingId(null);
      setProductToDelete(null);
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-text">Products</h1>
          <p className="mt-2 text-sm text-muted">
            Manage your products. New products are reviewed before going live.
          </p>
        </div>

        <Link
          href="/seller/products/add"
          className="border border-primary bg-primary px-4 py-2 text-sm font-medium text-text transition hover:opacity-90"
        >
          Add product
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
        <p className="text-sm text-muted">Loading products...</p>
      ) : products.length === 0 ? (
        <p className="text-sm text-muted">
          You haven&apos;t added any products yet.
        </p>
      ) : (
        <div className="overflow-x-auto border border-border bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-bg text-text">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Stock</th>
                <th className="px-4 py-3 font-medium">Status</th>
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
                      <div className="text-xs text-muted">{product.slug}</div>
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {product.category?.name || "—"}
                    </td>
                    <td className="px-4 py-3 text-muted">{product.price}</td>
                    <td className="px-4 py-3 text-muted">{product.stock}</td>
                    <td className="px-4 py-3 text-muted">
                      {!product.isAccepted
                        ? "Pending review"
                        : product.isActive
                          ? "Active"
                          : "Inactive"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/seller/products/${product._id}/edit`}
                          className="flex items-center gap-1 border border-border px-3 py-1.5 text-xs font-medium text-muted transition hover:border-primary hover:text-text"
                        >
                          <FiEdit2 size={12} />
                          Edit
                        </Link>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => setProductToDelete(product)}
                          className="border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          Delete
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

      <ConfirmModal
        open={Boolean(productToDelete)}
        title="Delete product"
        description={
          productToDelete
            ? `Are you sure you want to delete "${productToDelete.name}"? This cannot be undone.`
            : ""
        }
        loading={pendingId === productToDelete?._id}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setProductToDelete(null)}
      />
    </div>
  );
}
