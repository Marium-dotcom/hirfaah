import { apiRequest } from "./client";

export const loginUser = (credentials) => {
  return apiRequest("/users/login", {
    method: "POST",
    body: credentials,
  });
};

export const registerUser = (payload) => {
  return apiRequest("/users/register", {
    method: "POST",
    body: payload,
  });
};

// The auth token lives in an httpOnly cookie set by the API;
// only non-sensitive user info is kept client-side for display.
export const saveAuthSession = ({ user }) => {
  if (typeof window === "undefined") return;

  localStorage.setItem("user", JSON.stringify(user));
};

export const clearAuthSession = () => {
  if (typeof window === "undefined") return;

  localStorage.removeItem("user");
  // Legacy key from when the token was stored client-side.
  localStorage.removeItem("token");
};

export const logoutUser = async () => {
  try {
    await apiRequest("/users/logout", { method: "POST" });
  } finally {
    clearAuthSession();
  }
};

export const getCurrentUser = () => {
  return apiRequest("/users/me", { auth: true });
};

export const changePassword = (currentPassword, newPassword) => {
  return apiRequest("/users/change-password", {
    method: "PATCH",
    body: { currentPassword, newPassword },
    auth: true,
  });
};

export const forgotPassword = (email) => {
  return apiRequest("/users/forgot-password", {
    method: "POST",
    body: { email },
  });
};

export const resetPassword = (token, password) => {
  return apiRequest("/users/reset-password", {
    method: "POST",
    body: { token, password },
  });
};
