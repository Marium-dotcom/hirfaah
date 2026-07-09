import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      index: true,
    },

    store: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Store",
      required: true,
      index: true,
    },

    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },

    customerName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    // Kept for auditing/deduplication; never exposed publicly
    customerEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },

    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },

    comment: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      index: true,
    },
  },
  { timestamps: true }
);

// One review per product per order
reviewSchema.index({ product: 1, order: 1 }, { unique: true });
reviewSchema.index({ product: 1, status: 1, createdAt: -1 });
reviewSchema.index({ status: 1, createdAt: -1 });

// Keep the cached rating on Product in sync with approved reviews
reviewSchema.statics.recalcProductRating = async function (productId) {
  const [stats] = await this.aggregate([
    {
      $match: {
        product: new mongoose.Types.ObjectId(String(productId)),
        status: "approved",
      },
    },
    { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);

  await mongoose.model("Product").findByIdAndUpdate(productId, {
    averageRating: stats ? Math.round(stats.avg * 10) / 10 : 0,
    totalReviews: stats ? stats.count : 0,
  });
};

const Review = mongoose.model("Review", reviewSchema);

export default Review;
