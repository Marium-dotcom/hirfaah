import express from "express";
import {
  getAdminSettlementsOverview,
  getStoreSettlements,
  recordPayout,
  recordCollection,
  recordAdjustment,
  getMyBalance,
} from "../controllers/settlement.controller.js";
import { protect, authorize } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/my-balance", protect, authorize("seller", "admin"), getMyBalance);
router.get("/admin/overview", protect, authorize("admin"), getAdminSettlementsOverview);
router.get("/admin/store/:storeId", protect, authorize("admin"), getStoreSettlements);
router.post("/admin/store/:storeId/payout", protect, authorize("admin"), recordPayout);
router.post("/admin/store/:storeId/collection", protect, authorize("admin"), recordCollection);
router.post("/admin/store/:storeId/adjustment", protect, authorize("admin"), recordAdjustment);

export default router;
