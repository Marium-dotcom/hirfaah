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

export const saveAuthSession = ({ token, user }) => {
  if (typeof window === "undefined") return;

  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
};

export const getCurrentUser = () => {
  return apiRequest("/users/me", { auth: true });
};
