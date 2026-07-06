import express from "express";
import { getPaymentConfig, paymobWebhook } from "../controllers/payment.controller.js";

const router = express.Router();

router.get("/config", getPaymentConfig);
router.post("/paymob/webhook", paymobWebhook);

export default router;
