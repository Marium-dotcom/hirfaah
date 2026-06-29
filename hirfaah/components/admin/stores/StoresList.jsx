"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  deleteStore,
  getStores,
  updateStoreStatus,
} from "@/lib/api/stores";
import ConfirmModal from "@/components/ui/ConfirmModal";

const statusOptions = ["pending", "approved", "rejected", "suspended"];

export default function StoresList() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pendingId, setPendingId] = useState(null);
  const [storeToDelete, setStoreToDelete] = useState(null);

  const fetchStores = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getStores({ auth: true });
      setStores(data.stores || []);
    } catch (err) {
      setError(err.message || "Failed to fetch stores");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStores();
  }, []);

  const handleStatusChange = async (storeId, status) => {
    setPendingId(storeId);
    setMessage("");
    setError("");

    try {
      const data = await updateStoreStatus(storeId, { status });

      setStores((prev) =>
        prev.map((store) => (store._id === storeId ? data.store : store))
      );
      setMessage(data.message || "Store status updated");
    } catch (err) {
      setError(err.message || "Failed to update store status");
    } finally {
      setPendingId(null);
    }
  };

  const handleToggle = async (storeId, field, value) => {
    setPendingId(storeId);
    setMessage("");
    setError("");

    try {
      const data = await updateStoreStatus(storeId, { [field]: value });

      setStores((prev) =>
        prev.map((store) => (store._id === storeId ? data.store : store))
      );
      setMessage(data.message || "Store updated");
    } catch (err) {
      setError(err.message || "Failed to update store");
    } finally {
      setPendingId(null);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!storeToDelete) return;

    const storeId = storeToDelete._id;

    setPendingId(storeId);
    setMessage("");
    setError("");

    try {
      await deleteStore(storeId);

      setStores((prev) => prev.filter((store) => store._id !== storeId));
      setMessage("Store deleted successfully");
    } catch (err) {
      setError(err.message || "Failed to delete store");
    } finally {
      setPendingId(null);
      setStoreToDelete(null);
    }
  };

  return (
    <div className="w-full border border-border bg-bg p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-text">Stores</h2>
        <p className="mt-2 text-sm text-muted">
          Manage seller stores: approve, suspend, feature, or delete.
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
        <p className="text-sm text-muted">Loading stores...</p>
      ) : stores.length === 0 ? (
        <p className="text-sm text-muted">No stores found.</p>
      ) : (
        <div className="overflow-x-auto border border-border bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-bg text-text">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Owner</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Active</th>
                <th className="px-4 py-3 font-medium">Featured</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {stores.map((store) => {
                const isPending = pendingId === store._id;

                return (
                  <tr key={store._id} className="border-b border-border">
                    <td className="px-4 py-3 text-text">
                      {store.name}
                      <div className="text-xs text-muted">{store.slug}</div>
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {store.owner?.name || "—"}
                      <div className="text-xs">{store.owner?.email}</div>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={store.status}
                        disabled={isPending}
                        onChange={(e) =>
                          handleStatusChange(store._id, e.target.value)
                        }
                        className="border border-border bg-white px-2 py-1 text-sm text-text outline-none disabled:opacity-60"
                      >
                        {statusOptions.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={store.isActive}
                        disabled={isPending}
                        onChange={(e) =>
                          handleToggle(
                            store._id,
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
                        checked={store.isFeatured}
                        disabled={isPending}
                        onChange={(e) =>
                          handleToggle(
                            store._id,
                            "isFeatured",
                            e.target.checked
                          )
                        }
                        className="h-4 w-4 accent-primary disabled:opacity-60"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/admin-dashboard/stores-settings/${store._id}`}
                          className="border border-border bg-white px-3 py-1.5 text-xs font-medium text-text transition hover:bg-bg"
                        >
                          View / Edit
                        </Link>

                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => setStoreToDelete(store)}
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
        open={Boolean(storeToDelete)}
        title="Delete store"
        description={
          storeToDelete
            ? `Are you sure you want to delete "${storeToDelete.name}"? This cannot be undone.`
            : ""
        }
        loading={pendingId === storeToDelete?._id}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setStoreToDelete(null)}
      />
    </div>
  );
}
