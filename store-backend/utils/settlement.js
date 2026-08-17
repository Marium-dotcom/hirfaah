import Settlement from "../models/settlement.model.js";

// Every order item snapshots its seller alongside its store, so the seller
// for a given store can be read straight off the order -- no extra Store
// lookup needed just to know who to credit/charge.
const sellerByStore = (order) => {
  const map = new Map();
  for (const item of order.items) {
    map.set(String(item.store), item.seller);
  }
  return map;
};

// Called once an order reaches "delivered" -- the point both payment
// methods agree the sale is final, matching when the platform's fee
// revenue counts as earned rather than pending.
//
// Online orders post a "sale" entry per store (the gateway already holds
// the money; the platform owes the store their base back). COD orders
// post a "service_fee" entry per store (the store's own courier already
// collected the fee in cash; the store owes it back). Idempotent -- safe
// to call more than once for the same order.
export const createDeliveryLedgerEntries = async (order) => {
  const type =
    order.paymentMethod === "paymob" && order.paymentStatus === "paid"
      ? "sale"
      : order.paymentMethod === "cod"
      ? "service_fee"
      : null;

  if (!type) return;

  const sellers = sellerByStore(order);
  const rows = order.commission
    .map((c) => ({
      store: c.store,
      amount: type === "sale" ? c.base : c.feeShare,
    }))
    .filter((row) => row.amount > 0);

  const ops = rows.map((row) => ({
    updateOne: {
      filter: { order: order._id, store: row.store, type },
      update: {
        $setOnInsert: {
          order: order._id,
          orderNumber: order.orderNumber,
          store: row.store,
          seller: sellers.get(String(row.store)),
          type,
          amount: row.amount,
          status: "pending",
        },
      },
      upsert: true,
    },
  }));

  if (ops.length) await Settlement.bulkWrite(ops);
};
