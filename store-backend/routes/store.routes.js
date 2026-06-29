import express from "express";
import {
  createStore,
  getMyStore,
  getStoreById,
  getStoreBySlug,
  updateMyStore,
  updateStore,
  getAllStores,
  updateStoreStatus,
  deleteStore,
} from "../controllers/store.controller.js";
import { protect, authorize } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/", getAllStores);
router.get("/my-store", protect, authorize("seller", "admin"), getMyStore);
router.get("/slug/:slug", getStoreBySlug);
router.get("/:id", protect, authorize("admin"), getStoreById);

router.post("/", protect, authorize("seller", "admin"), createStore);
router.put("/my-store", protect, authorize("seller", "admin"), updateMyStore);
router.put("/:id", protect, authorize("admin"), updateStore);

router.patch(
  "/:id/status",
  protect,
  authorize("admin"),
  updateStoreStatus
);

router.delete("/:id", protect, authorize("admin"), deleteStore);

export default router;