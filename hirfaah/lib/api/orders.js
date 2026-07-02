import { apiRequest } from "./client.js";

export const placeOrder = (payload) =>
  apiRequest("/orders", { method: "POST", body: payload });
