import mongoose from "mongoose";

// Backs atomic, gapless-enough sequence numbers (e.g. Order.orderNumber).
// _id is the sequence's name so multiple counters can share this one
// collection.
const counterSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 0 },
});

const Counter = mongoose.model("Counter", counterSchema);

export default Counter;
