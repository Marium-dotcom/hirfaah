import express from "express";
import {
  createProduct,
  getAllProducts,
  getMyProducts,
  getMyProductById,
  getProductsByStore,
  getProductBySlug,
  updateMyProduct,
  updateProductStatus,
  adminUpdateProduct,
  deleteMyProduct,
} from "../controllers/product.controller.js";
import { protect, authorize } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/", getAllProducts);
router.get("/my-products", protect, authorize("seller", "admin"), getMyProducts);
router.get("/my-products/:id", protect, authorize("seller", "admin"), getMyProductById);
router.get("/slug/:slug", getProductBySlug);
router.get(
  "/store/:storeId",
  protect,
  authorize("admin"),
  getProductsByStore
);

router.post("/", protect, authorize("seller", "admin"), createProduct);
router.put("/:id", protect, authorize("seller", "admin"), updateMyProduct);
router.patch("/:id/status", protect, authorize("admin"), updateProductStatus);
router.put("/admin/:id", protect, authorize("admin"), adminUpdateProduct);
router.delete("/:id", protect, authorize("seller", "admin"), deleteMyProduct);

export default router;