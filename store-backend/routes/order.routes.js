import express from "express";
import {
  placeOrder,
  getOrders,
  getOrderById,
  getMyStoreOrders,
  getMyStoreStats,
  getAdminStats,
  updateOrderStatus,
  reportOrderDelivery,
} from "../controllers/order.controller.js";
import { protect, authorize } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/", placeOrder);
router.get("/my-store", protect, authorize("seller", "admin"), getMyStoreOrders);
router.get("/my-store/stats", protect, authorize("seller", "admin"), getMyStoreStats);
router.get("/stats", protect, authorize("admin"), getAdminStats);
router.get("/", protect, authorize("admin"), getOrders);
router.patch("/:id/status", protect, authorize("seller", "admin"), updateOrderStatus);
router.patch(
  "/:id/delivery-report",
  protect,
  authorize("seller", "admin"),
  reportOrderDelivery
);
router.get("/:id", protect, authorize("admin"), getOrderById);

export default router;
