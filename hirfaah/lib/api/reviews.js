import { apiRequest } from "./client.js";

export const getOrderForReview = (token, options = {}) =>
  apiRequest(`/reviews/order?token=${encodeURIComponent(token)}`, options);

export const submitReviews = (token, reviews) =>
  apiRequest("/reviews", { method: "POST", body: { token, reviews } });

export const getProductReviews = (productId, { page = 1, limit = 10, ...options } = {}) =>
  apiRequest(`/reviews/product/${productId}?page=${page}&limit=${limit}`, options);

export const getAdminReviews = ({ status = "", page = 1, limit = 20 } = {}) =>
  apiRequest(
    `/reviews?status=${encodeURIComponent(status)}&page=${page}&limit=${limit}`
  );

export const updateReviewStatus = (reviewId, status) =>
  apiRequest(`/reviews/${reviewId}/status`, { method: "PATCH", body: { status } });
