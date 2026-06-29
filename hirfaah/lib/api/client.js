const API_URL = process.env.NEXT_PUBLIC_API_URL;

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

const getBaseUrl = () => {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  return API_URL.replace(/\/$/, "");
};

export const getAuthToken = () => {
  if (typeof window === "undefined") return null;

  return localStorage.getItem("token");
};

const parseJson = async (response) => {
  const text = await response.text();

  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

export const apiRequest = async (
  path,
  { method = "GET", body, headers = {}, auth = false, token, ...fetchOptions } = {}
) => {
  const requestHeaders = { ...headers };
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  const hasBody = body !== undefined;

  if (hasBody && !isFormData && !requestHeaders["Content-Type"]) {
    requestHeaders["Content-Type"] = "application/json";
  }

  if (auth) {
    const authToken = token || getAuthToken();

    if (!authToken) {
      throw new Error("No token found. Please login first.");
    }

    requestHeaders.Authorization = `Bearer ${authToken}`;
  }

  const endpoint = path.startsWith("/") ? path : `/${path}`;
  const response = await fetch(`${getBaseUrl()}${endpoint}`, {
    method,
    headers: requestHeaders,
    body: hasBody && !isFormData ? JSON.stringify(body) : body,
    ...fetchOptions,
  });

  const data = await parseJson(response);

  if (!response.ok) {
    throw new ApiError(
      data?.message || "Request failed",
      response.status,
      data
    );
  }

  return data;
};
