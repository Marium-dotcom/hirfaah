// Platform service fee charged on top of what the client pays (product
// subtotal + shipping). The rate is a flat rate for whichever bracket the
// order's base value falls into -- not marginal/progressive like a tax
// bracket -- and only the lowest bracket carries an extra flat fee on top
// of the percentage.
//
// Vendors always keep their full listed price + shipping; the fee is never
// deducted from what they set. See COD/online settlement notes in
// order.controller.js for how this fee is actually collected/settled.
export const COMMISSION_TIERS = [
  { min: 0, max: 1000, rate: 0.07, flatFee: 10 },
  { min: 1001, max: 2499, rate: 0.07, flatFee: 0 },
  { min: 2500, max: 4999, rate: 0.06, flatFee: 0 },
  { min: 5000, max: 9999, rate: 0.055, flatFee: 0 },
  { min: 10000, max: 19999, rate: 0.0525, flatFee: 0 },
  { min: 20000, max: Infinity, rate: 0.05, flatFee: 0 },
];

const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

export const findCommissionTier = (orderBase) => {
  const base = Number(orderBase) || 0;
  return (
    COMMISSION_TIERS.find((tier) => base >= tier.min && base <= tier.max) ||
    COMMISSION_TIERS[COMMISSION_TIERS.length - 1]
  );
};

// orderBase = product subtotal + shipping total for the whole order (the
// amount the tier bracket -- and the percentage fee -- is calculated on).
export const calculateServiceFee = (orderBase) => {
  const base = Number(orderBase) || 0;
  const tier = findCommissionTier(base);
  const serviceFee = round2(base * tier.rate + tier.flatFee);

  return {
    tierMin: tier.min,
    tierMax: tier.max,
    rate: tier.rate,
    flatFee: tier.flatFee,
    serviceFee,
  };
};

// Splits a single order-level service fee across the stores present in the
// order, proportionally to each store's own base (its item subtotal + its
// own shipping price). Needed because the tier is decided by the whole
// order, but each vendor is settled individually.
//
// storeBases: [{ store, base }]
// Returns storeBases with a `feeShare` added, rounded to 2 decimals, with
// any rounding drift folded into the largest share so the shares always
// sum to exactly `serviceFee`.
export const allocateServiceFee = (storeBases, serviceFee) => {
  const orderBase = storeBases.reduce((sum, s) => sum + s.base, 0);

  if (!storeBases.length || orderBase <= 0) {
    return storeBases.map((s) => ({ ...s, feeShare: 0 }));
  }

  const shares = storeBases.map((s) => ({
    ...s,
    feeShare: round2((s.base / orderBase) * serviceFee),
  }));

  const allocated = round2(shares.reduce((sum, s) => sum + s.feeShare, 0));
  const drift = round2(serviceFee - allocated);

  if (drift !== 0) {
    const largest = shares.reduce((a, b) => (b.base > a.base ? b : a), shares[0]);
    largest.feeShare = round2(largest.feeShare + drift);
  }

  return shares;
};
