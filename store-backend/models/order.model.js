import mongoose from "mongoose";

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
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, unique: true },
    items: { type: [orderItemSchema], required: true },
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
  },
  { timestamps: true }
);

orderSchema.pre("save", async function () {
  if (!this.isNew) return;
  const count = await mongoose.model("Order").countDocuments();
  this.orderNumber = `ORD-${String(count + 1).padStart(4, "0")}`;
});

const Order = mongoose.model("Order", orderSchema);

export default Order;
