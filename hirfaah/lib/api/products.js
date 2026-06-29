import { apiRequest } from "./client";

export const createProduct = (payload) => {
  return apiRequest("/products", {
    method: "POST",
    body: payload,
    auth: true,
  });
};

export const getProductsByStore = (storeId, options) => {
  return apiRequest(`/products/store/${storeId}`, { ...options, auth: true });
};

export const updateProductStatus = (productId, payload) => {
  return apiRequest(`/products/${productId}/status`, {
    method: "PATCH",
    body: payload,
    auth: true,
  });
};
