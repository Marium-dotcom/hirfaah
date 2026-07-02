import express from "express";
import { placeOrder, getOrders, getOrderById } from "../controllers/order.controller.js";

const router = express.Router();

router.post("/", placeOrder);
router.get("/", getOrders);
router.get("/:id", getOrderById);

export default router;
