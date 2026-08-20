import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    // "order": a new order landed for a seller.
    // "delivery_report": a seller told the admin whether they delivered.
    type: {
      type: String,
      enum: ["order", "delivery_report"],
      default: "order",
    },
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      default: null,
    },
    // Structured payload so the client can render a localized message
    orderNumber: { type: String, default: "" },
    itemsCount: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    // delivery_report only
    deliveryStatus: {
      type: String,
      enum: ["delivered", "not_delivered", null],
      default: null,
    },
    storeName: { type: String, default: "" },
    note: { type: String, default: "" },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

notificationSchema.index({ user: 1, createdAt: -1 });
notificationSchema.index({ user: 1, read: 1 });

const Notification = mongoose.model("Notification", notificationSchema);

export default Notification;
