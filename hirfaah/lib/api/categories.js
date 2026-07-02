import { apiRequest } from "./client";

export const getCategories = (options) => {
  return apiRequest("/categories", options);
};

export const getCategoryBySlug = async (slug, options) => {
  try {
    const data = await apiRequest(`/categories/slug/${slug}`, options);

    return data?.category || null;
  } catch {
    return null;
  }
};

export const createCategory = (payload) => {
  return apiRequest("/categories", {
    method: "POST",
    body: payload,
    auth: true,
  });
};

export const updateCategory = (categoryId, payload) => {
  return apiRequest(`/categories/${categoryId}`, {
    method: "PUT",
    body: payload,
    auth: true,
  });
};

export const deleteCategory = (categoryId) => {
  return apiRequest(`/categories/${categoryId}`, {
    method: "DELETE",
    auth: true,
  });
};
