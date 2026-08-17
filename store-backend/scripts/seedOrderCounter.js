// One-time migration: seeds the "orderNumber" counter from the highest
// existing Order.orderNumber, so the new atomic counter (see
// utils/counter.js) continues right where the old countDocuments()-based
// generator left off instead of restarting from 1 and colliding with
// existing orders.
//
// Safe to re-run -- uses $max, so it can only push the counter up to the
// current real maximum, never back down.
import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import Order from "../models/order.model.js";
import Counter from "../models/counter.model.js";

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);

  const orders = await Order.find({}, "orderNumber").lean();
  const maxSeq = orders.reduce((max, o) => {
    const match = /^ORD-(\d+)$/.exec(o.orderNumber || "");
    const n = match ? Number(match[1]) : 0;
    return Math.max(max, n);
  }, 0);

  const result = await Counter.findByIdAndUpdate(
    "orderNumber",
    { $max: { seq: maxSeq } },
    { new: true, upsert: true }
  );

  console.log(
    `Existing max order number: ORD-${String(maxSeq).padStart(4, "0")} (${orders.length} orders scanned). Counter now at seq=${result.seq}.`
  );

  await mongoose.disconnect();
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
