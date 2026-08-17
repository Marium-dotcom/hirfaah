/**
 * Mirrors store-backend/utils/commission.js. Display-only: this lets the
 * customer see the true total before they submit, but the backend
 * recomputes and snapshots the authoritative fee at order creation --
 * exactly like prices and stock, this is never trusted from the client.
 */
const COMMISSION_TIERS = [
  { min: 0, max: 1000, rate: 0.07, flatFee: 10 },
  { min: 1001, max: 2499, rate: 0.07, flatFee: 0 },
  { min: 2500, max: 4999, rate: 0.06, flatFee: 0 },
  { min: 5000, max: 9999, rate: 0.055, flatFee: 0 },
  { min: 10000, max: 19999, rate: 0.0525, flatFee: 0 },
  { min: 20000, max: Infinity, rate: 0.05, flatFee: 0 },
];

export const calculateServiceFee = (orderBase) => {
  const base = Number(orderBase) || 0;
  const tier =
    COMMISSION_TIERS.find((t) => base >= t.min && base <= t.max) ||
    COMMISSION_TIERS[COMMISSION_TIERS.length - 1];

  return Math.round((base * tier.rate + tier.flatFee) * 100) / 100;
};
