import { apiRequest } from "./client.js";

export const placeOrder = (payload) =>
  apiRequest("/orders", { method: "POST", body: payload });

export const getMyStoreOrders = () => apiRequest("/orders/my-store");

export const getMyStoreStats = () => apiRequest("/orders/my-store/stats");

export const getAdminOrders = ({ page = 1, limit = 20 } = {}) =>
  apiRequest(`/orders?page=${page}&limit=${limit}`);

export const getAdminStats = () => apiRequest("/orders/stats");

export const updateOrderStatus = (orderId, status) =>
  apiRequest(`/orders/${orderId}/status`, { method: "PATCH", body: { status } });
