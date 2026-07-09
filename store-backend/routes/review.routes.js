import express from "express";
import {
  getOrderForReview,
  submitReviews,
  getProductReviews,
  getAdminReviews,
  updateReviewStatus,
} from "../controllers/review.controller.js";
import { protect, authorize } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/order", getOrderForReview);
router.post("/", submitReviews);
router.get("/product/:productId", getProductReviews);
router.get("/", protect, authorize("admin"), getAdminReviews);
router.patch("/:id/status", protect, authorize("admin"), updateReviewStatus);

export default router;
