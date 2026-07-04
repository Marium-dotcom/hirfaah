"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import {
  FiBook,
  FiChevronDown,
  FiChevronRight,
  FiEdit2,
  FiFolder,
} from "react-icons/fi";
import { deleteCategory, getCategories } from "@/lib/api/categories";
import ConfirmModal from "@/components/ui/ConfirmModal";
import EditCategoryModal from "./EditCategoryModal";

export default function CategoriesList() {
  const t = useTranslations("adminDashboard.categories");

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pendingId, setPendingId] = useState(null);
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const [expandedIds, setExpandedIds] = useState(new Set());
  const [categoryToEdit, setCategoryToEdit] = useState(null);

  const parentCategories = useMemo(
    () => categories.filter((category) => !category.parent),
    [categories]
  );

  const childrenByParentId = useMemo(() => {
    const map = new Map();

    categories.forEach((category) => {
      if (!category.parent) return;

      const parentId = category.parent._id || category.parent;
      const siblings = map.get(parentId) || [];
      siblings.push(category);
      map.set(parentId, siblings);
    });

    return map;
  }, [categories]);

  const toggleExpanded = (categoryId) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);

      if (next.has(categoryId)) {
        next.delete(categoryId);
      } else {
        next.add(categoryId);
      }

      return next;
    });
  };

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

  const handleEditSaved = (updatedCategory) => {
    setCategories((prev) =>
      prev.map((c) => (c._id === updatedCategory._id ? updatedCategory : c))
    );
    setCategoryToEdit(null);
    setMessage(t("updatedSuccess"));
  };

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
      setMessage(t("deletedSuccess"));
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
          <h2 className="text-2xl font-semibold text-text">{t("title")}</h2>
          <p className="mt-2 text-sm text-muted">{t("subtitle")}</p>
        </div>

        <Link
          href="/admin-dashboard/categories-settings/add"
          className="border border-primary bg-primary px-4 py-2 text-sm font-medium text-text transition hover:bg-primary-dark"
        >
          {t("addButton")}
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
      ) : categories.length === 0 ? (
        <p className="text-sm text-muted">{t("empty")}</p>
      ) : (
        <div className="border border-border bg-white">
          {parentCategories.map((category) => {
            const children = childrenByParentId.get(category._id) || [];
            const hasChildren = children.length > 0;
            const isExpanded = expandedIds.has(category._id);
            const isPending = pendingId === category._id;

            return (
              <div key={category._id} className="border-b border-border last:border-b-0">
                <div className="flex items-center justify-between gap-4 px-4 py-3">
                  <div className="flex min-w-0 items-center gap-2">
                    {hasChildren ? (
                      <button
                        type="button"
                        onClick={() => toggleExpanded(category._id)}
                        className="text-muted"
                        aria-label={isExpanded ? "Collapse" : "Expand"}
                      >
                        {isExpanded ? (
                          <FiChevronDown size={18} />
                        ) : (
                          <FiChevronRight size={18} />
                        )}
                      </button>
                    ) : (
                      <span className="w-4.5" />
                    )}
                    <FiFolder size={18} className="shrink-0 text-secondary" />
                    <span className="truncate font-medium text-text">
                      {category.name}
                    </span>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <span className="hidden text-xs text-muted sm:inline">
                      {category.slug}
                    </span>
                    <span className="text-xs text-muted">
                      {category.isActive ? t("active") : t("inactive")}
                    </span>
                    <button
                      type="button"
                      onClick={() => setCategoryToEdit(category)}
                      className="flex items-center gap-1 border border-border px-3 py-1.5 text-xs font-medium text-text transition hover:border-primary hover:text-primary"
                    >
                      <FiEdit2 size={12} />
                      {t("edit")}
                    </button>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => setCategoryToDelete(category)}
                      className="border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {t("delete")}
                    </button>
                  </div>
                </div>

                {hasChildren && isExpanded && (
                  <div>
                    {children.map((child) => {
                      const isChildPending = pendingId === child._id;

                      return (
                        <div
                          key={child._id}
                          className="flex items-center justify-between gap-4 border-t border-border px-4 py-3 pl-12"
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <FiBook size={18} className="shrink-0 text-muted" />
                            <span className="truncate text-text">{child.name}</span>
                          </div>

                          <div className="flex shrink-0 items-center gap-3">
                            <span className="hidden text-xs text-muted sm:inline">
                              {child.slug}
                            </span>
                            <span className="text-xs text-muted">
                              {child.isActive ? t("active") : t("inactive")}
                            </span>
                            <button
                              type="button"
                              onClick={() => setCategoryToEdit(child)}
                              className="flex items-center gap-1 border border-border px-3 py-1.5 text-xs font-medium text-text transition hover:border-primary hover:text-primary"
                            >
                              <FiEdit2 size={12} />
                              {t("edit")}
                            </button>
                            <button
                              type="button"
                              disabled={isChildPending}
                              onClick={() => setCategoryToDelete(child)}
                              className="border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              {t("delete")}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <ConfirmModal
        open={Boolean(categoryToDelete)}
        title={t("deleteTitle")}
        description={
          categoryToDelete
            ? t("deleteDescription", { name: categoryToDelete.name })
            : ""
        }
        loading={pendingId === categoryToDelete?._id}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setCategoryToDelete(null)}
      />

      {categoryToEdit && (
        <EditCategoryModal
          category={categoryToEdit}
          allCategories={categories}
          onClose={() => setCategoryToEdit(null)}
          onSaved={handleEditSaved}
        />
      )}
    </div>
  );
}
