import { apiRequest } from "./client.js";

export const getMyNotifications = ({ page = 1, limit = 10 } = {}) =>
  apiRequest(`/notifications?page=${page}&limit=${limit}`);

export const getUnreadNotificationsCount = () =>
  apiRequest("/notifications/unread-count");

export const markNotificationRead = (notificationId) =>
  apiRequest(`/notifications/${notificationId}/read`, { method: "PATCH" });

export const markAllNotificationsRead = () =>
  apiRequest("/notifications/read-all", { method: "PATCH" });
