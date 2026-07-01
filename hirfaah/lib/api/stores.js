import { apiRequest } from "./client";

export const getStores = (options) => {
  return apiRequest("/stores", options);
};

export const getApprovedStores = (options) => {
  return apiRequest("/stores?status=approved&isActive=true", options);
};

export const getFeaturedStores = (options) => {
  return apiRequest("/stores?status=approved&isActive=true&featured=true", options);
};

export const getStoreBySlug = async (slug, options) => {
  try {
    const data = await apiRequest(`/stores/slug/${slug}`, options);

    return data?.store || null;
  } catch {
    return null;
  }
};

export const getMyStore = (options) => {
  return apiRequest("/stores/my-store", { ...options, auth: true });
};

export const getStoreById = (storeId, options) => {
  return apiRequest(`/stores/${storeId}`, { ...options, auth: true });
};

export const createStore = (payload) => {
  return apiRequest("/stores", {
    method: "POST",
    body: payload,
    auth: true,
  });
};

export const updateMyStore = (payload) => {
  return apiRequest("/stores/my-store", {
    method: "PUT",
    body: payload,
    auth: true,
  });
};

export const updateStore = (storeId, payload) => {
  return apiRequest(`/stores/${storeId}`, {
    method: "PUT",
    body: payload,
    auth: true,
  });
};

export const updateStoreStatus = (storeId, payload) => {
  return apiRequest(`/stores/${storeId}/status`, {
    method: "PATCH",
    body: payload,
    auth: true,
  });
};

export const deleteStore = (storeId) => {
  return apiRequest(`/stores/${storeId}`, {
    method: "DELETE",
    auth: true,
  });
};
