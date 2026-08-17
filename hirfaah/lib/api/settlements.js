import { apiRequest } from "./client.js";

export const getMyBalance = () => apiRequest("/settlements/my-balance");

export const getAdminSettlementsOverview = () => apiRequest("/settlements/admin/overview");

export const getStoreSettlements = (storeId) =>
  apiRequest(`/settlements/admin/store/${storeId}`);

export const recordPayout = (storeId, payload) =>
  apiRequest(`/settlements/admin/store/${storeId}/payout`, { method: "POST", body: payload });

export const recordCollection = (storeId, payload) =>
  apiRequest(`/settlements/admin/store/${storeId}/collection`, { method: "POST", body: payload });

export const recordAdjustment = (storeId, payload) =>
  apiRequest(`/settlements/admin/store/${storeId}/adjustment`, { method: "POST", body: payload });
