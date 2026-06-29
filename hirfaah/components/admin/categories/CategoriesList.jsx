"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { deleteCategory, getCategories } from "@/lib/api/categories";
import ConfirmModal from "@/components/ui/ConfirmModal";

export default function CategoriesList() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pendingId, setPendingId] = useState(null);
  const [categoryToDelete, setCategoryToDelete] = useState(null);

  const fetchCategories = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getCategories();
      setCategories(data.categories || []);
    } catch (err) {
      setError(err.message || "Failed to fetch categories");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleDeleteConfirm = async () => {
    if (!categoryToDelete) return;

    const categoryId = categoryToDelete._id;

    setPendingId(categoryId);
    setMessage("");
    setError("");

    try {
      await deleteCategory(categoryId);

      setCategories((prev) =>
        prev.filter((category) => category._id !== categoryId)
      );
      setMessage("Category deleted successfully");
    } catch (err) {
      setError(err.message || "Failed to delete category");
    } finally {
      setPendingId(null);
      setCategoryToDelete(null);
    }
  };

  return (
    <div className="w-full border border-border bg-bg p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-text">Categories</h2>
          <p className="mt-2 text-sm text-muted">
            Manage categories: add new ones or delete existing ones.
          </p>
        </div>

        <Link
          href="/admin-dashboard/categories-settings/add"
          className="border border-primary bg-primary px-4 py-2 text-sm font-medium text-text transition hover:bg-primary-dark"
        >
          Add category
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
        <p className="text-sm text-muted">Loading categories...</p>
      ) : categories.length === 0 ? (
        <p className="text-sm text-muted">No categories found.</p>
      ) : (
        <div className="overflow-x-auto border border-border bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-bg text-text">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Slug</th>
                <th className="px-4 py-3 font-medium">Parent</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => {
                const isPending = pendingId === category._id;

                return (
                  <tr key={category._id} className="border-b border-border">
                    <td className="px-4 py-3 text-text">{category.name}</td>
                    <td className="px-4 py-3 text-muted">{category.slug}</td>
                    <td className="px-4 py-3 text-muted">
                      {category.parent?.name || "—"}
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {category.isActive ? "Active" : "Inactive"}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => setCategoryToDelete(category)}
                        className="border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        open={Boolean(categoryToDelete)}
        title="Delete category"
        description={
          categoryToDelete
            ? `Are you sure you want to delete "${categoryToDelete.name}"? This cannot be undone.`
            : ""
        }
        loading={pendingId === categoryToDelete?._id}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setCategoryToDelete(null)}
      />
    </div>
  );
}
