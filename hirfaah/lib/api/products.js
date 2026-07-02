import { apiRequest } from "./client";

export const getProducts = (params = {}, options) => {
  const query = new URLSearchParams(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== "")
  ).toString();

  return apiRequest(`/products${query ? `?${query}` : ""}`, options);
};

export const getProductBySlug = async (slug, options) => {
  try {
    const data = await apiRequest(`/products/slug/${slug}`, options);

    return data?.product || null;
  } catch {
    return null;
  }
};

export const createProduct = (payload) => {
  return apiRequest("/products", {
    method: "POST",
    body: payload,
    auth: true,
  });
};

export const getMyProducts = (options) => {
  return apiRequest("/products/my-products", { ...options, auth: true });
};

export const getMyProductById = async (id) => {
  try {
    const data = await apiRequest(`/products/my-products/${id}`, { auth: true });
    return data?.product || null;
  } catch {
    return null;
  }
};

export const getProductsByStore = (storeId, options) => {
  return apiRequest(`/products/store/${storeId}`, { ...options, auth: true });
};

export const updateMyProduct = (productId, payload) => {
  return apiRequest(`/products/${productId}`, {
    method: "PUT",
    body: payload,
    auth: true,
  });
};

export const updateProductStatus = (productId, payload) => {
  return apiRequest(`/products/${productId}/status`, {
    method: "PATCH",
    body: payload,
    auth: true,
  });
};

export const adminUpdateProduct = (productId, payload) => {
  return apiRequest(`/products/admin/${productId}`, {
    method: "PUT",
    body: payload,
    auth: true,
  });
};

export const deleteMyProduct = (productId) => {
  return apiRequest(`/products/${productId}`, {
    method: "DELETE",
    auth: true,
  });
};
