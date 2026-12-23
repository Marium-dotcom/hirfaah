import mongoose from "mongoose";
import { getNextSequence } from "../utils/counter.js";

// What the customer picked from the product's option groups (Size: M,
// Color: Red). Snapshotted onto the line so the vendor's fulfillment email
// and the order record keep the choice even if the seller later edits or
// removes that option from the product.
const orderItemOptionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    nameAr: { type: String, default: "" },
    value: { type: String, required: true },
    valueAr: { type: String, default: "" },
  },
  { _id: false }
);

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    store: { type: mongoose.Schema.Types.ObjectId, ref: "Store", required: true, index: true },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true },
    nameAr: { type: String, default: "" },
    slug: { type: String, required: true },
    price: { type: Number, required: true },
    qty: { type: Number, required: true, min: 1 },
    image: { type: String, default: "" },
    selectedOptions: { type: [orderItemOptionSchema], default: [] },
  },
  { _id: false }
);

// Shipping price per store, captured at checkout so later changes to a
// store's shippingPrice never rewrite what past orders were quoted
const orderShippingSchema = new mongoose.Schema(
  {
    store: { type: mongoose.Schema.Types.ObjectId, ref: "Store", required: true },
    price: { type: Number, required: true, default: 0, min: 0 },
  },
  { _id: false }
);

// Each store's share of the order's service fee, captured at checkout.
// `base` is that store's own subtotal + its own shipping price -- the
// amount its `feeShare` was proportioned from -- so a later settlement can
// always re-derive how a vendor's share was calculated.
const orderCommissionSchema = new mongoose.Schema(
  {
    store: { type: mongoose.Schema.Types.ObjectId, ref: "Store", required: true },
    base: { type: Number, required: true, min: 0 },
    feeShare: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

// A seller's own report on whether they got their part of the order to the
// customer. Advisory only -- it notifies the admin, who still owns the
// order's actual `status`. One entry per store, so a multi-store order keeps
// each seller's report separate.
const orderDeliveryReportSchema = new mongoose.Schema(
  {
    store: { type: mongoose.Schema.Types.ObjectId, ref: "Store", required: true },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    status: {
      type: String,
      enum: ["delivered", "not_delivered"],
      required: true,
    },
    note: { type: String, default: "", maxlength: 500 },
    reportedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, unique: true },
    items: { type: [orderItemSchema], required: true },
    shipping: { type: [orderShippingSchema], default: [] },
    shippingTotal: { type: Number, default: 0, min: 0 },
    customer: {
      fullName: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, required: true },
    },
    address: {
      governorate: { type: String, required: true },
      city: { type: String, required: true },
      street: { type: String, required: true },
      building: { type: String, default: "" },
      notes: { type: String, default: "" },
    },
    total: { type: Number, required: true },
    // Platform service fee (commission), computed once at checkout from the
    // COMMISSION_TIERS table in utils/commission.js and snapshotted here so
    // later rate-table changes never rewrite what past orders were charged.
    // Added on top of what the customer pays -- never deducted from a
    // vendor's price. `commission` breaks it down per store for settlement.
    serviceFee: { type: Number, default: 0, min: 0 },
    commissionRate: { type: Number, default: 0, min: 0 },
    commissionFlatFee: { type: Number, default: 0, min: 0 },
    commission: { type: [orderCommissionSchema], default: [] },
    paymentMethod: { type: String, enum: ["cod", "paymob"], default: "cod" },
    paymentStatus: {
      type: String,
      enum: ["unpaid", "pending", "paid", "failed"],
      default: "unpaid",
    },
    paymob: {
      intentionId: { type: String, default: "" },
      orderId: { type: String, default: "" },
      transactionId: { type: String, default: "" },
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "shipped", "delivered", "cancelled"],
      default: "pending",
    },
    deliveryReports: { type: [orderDeliveryReportSchema], default: [] },
  },
  { timestamps: true }
);

orderSchema.pre("save", async function () {
  if (!this.isNew) return;
  // countDocuments() reads and writes as two separate steps, so concurrent
  // checkouts can both read the same count and collide on the same
  // orderNumber. $inc on a counter document is atomic in MongoDB, so this
  // can never hand out the same number twice.
  const seq = await getNextSequence("orderNumber");
  this.orderNumber = `ORD-${String(seq).padStart(4, "0")}`;
});

const Order = mongoose.model("Order", orderSchema);

export default Order;
