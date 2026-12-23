import { apiRequest } from "./client.js";

export const placeOrder = (payload) =>
  apiRequest("/orders", { method: "POST", body: payload });

export const getMyStoreOrders = ({ page = 1, limit = 20 } = {}) =>
  apiRequest(`/orders/my-store?page=${page}&limit=${limit}`);

export const getMyStoreStats = () => apiRequest("/orders/my-store/stats");

export const getAdminOrders = ({ page = 1, limit = 20 } = {}) =>
  apiRequest(`/orders?page=${page}&limit=${limit}`);

export const getAdminStats = () => apiRequest("/orders/stats");

export const updateOrderStatus = (orderId, status) =>
  apiRequest(`/orders/${orderId}/status`, { method: "PATCH", body: { status } });

// Seller -> admin only. Reports whether the store got the order to the
// customer; it does not change the order's status.
export const reportOrderDelivery = (orderId, { status, note = "" }) =>
  apiRequest(`/orders/${orderId}/delivery-report`, {
    method: "PATCH",
    body: { status, note },
  });
