import { apiRequest } from "./client.js";

export const getPaymentConfig = () => apiRequest("/payments/config");
