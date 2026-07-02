import { apiRequest } from "./client.js";

export const submitApplication = (formData) =>
  apiRequest("/applications", { method: "POST", body: formData });
