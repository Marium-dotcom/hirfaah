import mongoose from "mongoose";

// A per-store financial ledger. Two kinds of entries:
//
// - Auto-posted at delivery ("sale", "service_fee"): a record of what
//   happened on one order. Online orders post "sale" (the gateway already
//   holds the money, so the platform owes the store their base back).
//   COD orders post "service_fee" (the store's own courier already
//   collected the fee in cash along with the sale, so the store owes it
//   back). These start "pending" and flip to "settled" when an admin
//   records the corresponding payout/collection.
//
// - Manually recorded by an admin ("payout", "collection", "adjustment"):
//   the receipt for an actual money movement. Always created already
//   "settled" -- recording one *is* the settlement act. "adjustment" is
//   freestanding (no order), with a signed amount and a required note.
const settlementSchema = new mongoose.Schema(
  {
    store: { type: mongoose.Schema.Types.ObjectId, ref: "Store", required: true, index: true },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", index: true },
    orderNumber: { type: String, default: "" },
    type: {
      type: String,
      enum: ["sale", "service_fee", "payout", "collection", "adjustment"],
      required: true,
    },
    // Positive for every type except "adjustment", which carries a signed
    // amount (+ increases what's owed to the store, - increases what the
    // store owes the platform).
    amount: { type: Number, required: true },
    status: {
      type: String,
      enum: ["pending", "settled"],
      default: "pending",
      index: true,
    },
    settledAt: { type: Date },
    settledBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    reference: { type: String, default: "" },
    note: { type: String, default: "" },
  },
  { timestamps: true }
);

// Keeps the auto-posted "sale"/"service_fee" entries idempotent per
// (order, store) -- safe to call the posting function more than once for
// the same order. Scoped to just those two types via a partial filter, so
// it never constrains "payout"/"collection"/"adjustment", which are
// legitimately created more than once per store.
settlementSchema.index(
  { order: 1, store: 1, type: 1 },
  { unique: true, partialFilterExpression: { type: { $in: ["sale", "service_fee"] } } }
);

const Settlement = mongoose.model("Settlement", settlementSchema);

export default Settlement;
