import Review from "../models/review.model.js";
import Order from "../models/order.model.js";
import { verifyReviewToken } from "../utils/reviewToken.js";

const loadReviewableOrder = async (token) => {
  const orderId = verifyReviewToken(token);
  if (!orderId) {
    return { error: { status: 401, message: "Invalid or expired review link" } };
  }

  const order = await Order.findById(orderId);
  if (!order) {
    return { error: { status: 404, message: "Order not found" } };
  }

  if (order.status !== "delivered") {
    return {
      error: { status: 400, message: "This order has not been delivered yet" },
    };
  }

  return { order };
};

// GET /api/reviews/order?token=...  (public, token-gated)
export const getOrderForReview = async (req, res, next) => {
  try {
    const { order, error } = await loadReviewableOrder(req.query.token);
    if (error) {
      return res.status(error.status).json({ success: false, message: error.message });
    }

    const existing = await Review.find({ order: order._id }).select("product");
    const reviewedIds = new Set(existing.map((r) => String(r.product)));

    const items = order.items.map((item) => ({
      product: item.product,
      name: item.name,
      nameAr: item.nameAr,
      image: item.image,
      reviewed: reviewedIds.has(String(item.product)),
    }));

    return res.status(200).json({
      success: true,
      orderNumber: order.orderNumber,
      customerName: order.customer.fullName,
      items,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/reviews  (public, token-gated)
// body: { token, reviews: [{ product, rating, comment }] }
export const submitReviews = async (req, res, next) => {
  try {
    const { token, reviews } = req.body;

    if (!Array.isArray(reviews) || reviews.length === 0) {
      return res
        .status(400)
        .json({ success: false, message: "No reviews provided" });
    }

    const { order, error } = await loadReviewableOrder(token);
    if (error) {
      return res.status(error.status).json({ success: false, message: error.message });
    }

    const itemsByProduct = new Map(
      order.items.map((item) => [String(item.product), item])
    );

    for (const entry of reviews) {
      const item = itemsByProduct.get(String(entry.product));
      if (!item) {
        return res.status(400).json({
          success: false,
          message: "One of the reviewed products is not part of this order",
        });
      }

      const rating = Number(entry.rating);
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        return res.status(400).json({
          success: false,
          message: "Rating must be a whole number between 1 and 5",
        });
      }
    }

    const existing = await Review.find({ order: order._id }).select("product");
    const reviewedIds = new Set(existing.map((r) => String(r.product)));

    const docs = reviews
      .filter((entry) => !reviewedIds.has(String(entry.product)))
      .map((entry) => {
        const item = itemsByProduct.get(String(entry.product));
        return {
          product: item.product,
          store: item.store,
          order: order._id,
          customerName: order.customer.fullName,
          customerEmail: order.customer.email,
          rating: Number(entry.rating),
          comment: String(entry.comment || "").trim().slice(0, 2000),
        };
      });

    if (docs.length === 0) {
      return res.status(409).json({
        success: false,
        message: "These products have already been reviewed for this order",
      });
    }

    await Review.insertMany(docs);

    return res.status(201).json({ success: true, count: docs.length });
  } catch (error) {
    // Duplicate key from the unique { product, order } index (concurrent submits)
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "These products have already been reviewed for this order",
      });
    }
    next(error);
  }
};

// GET /api/reviews/product/:productId  (public, approved only)
export const getProductReviews = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);

    const filter = { product: req.params.productId, status: "approved" };

    const [reviews, total] = await Promise.all([
      Review.find(filter)
        .select("customerName rating comment createdAt")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Review.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      reviews,
      total,
      page,
      pages: Math.ceil(total / limit) || 1,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/reviews?status=pending&page=1&limit=20  (admin)
export const getAdminReviews = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);

    const allowedStatuses = Review.schema.path("status").enumValues;
    const filter = allowedStatuses.includes(req.query.status)
      ? { status: req.query.status }
      : {};

    const [reviews, total] = await Promise.all([
      Review.find(filter)
        .populate("product", "name nameAr slug images")
        .populate("store", "name nameAr")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Review.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      reviews,
      total,
      page,
      pages: Math.ceil(total / limit) || 1,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/reviews/:id/status  (admin) — body: { status: "approved" | "rejected" }
export const updateReviewStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status. Allowed: approved, rejected",
      });
    }

    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ success: false, message: "Review not found" });
    }

    review.status = status;
    await review.save();

    // Approved reviews feed the product's cached rating
    await Review.recalcProductRating(review.product);

    return res.status(200).json({ success: true, review });
  } catch (error) {
    next(error);
  }
};
