import Order from "../models/order.model.js";
import { isPaymobConfigured, verifyPaymobHmac } from "../utils/paymob.js";
import { sendOrderNotifications } from "./order.controller.js";

export const getPaymentConfig = (req, res) => {
  return res.status(200).json({ success: true, paymobEnabled: isPaymobConfigured() });
};

// Paymob "Transaction Processed" webhook — the source of truth for payment status
export const paymobWebhook = async (req, res, next) => {
  try {
    if (!isPaymobConfigured()) {
      return res.status(503).json({ success: false, message: "Paymob is not configured" });
    }

    const obj = req.body?.obj;

    // Other callback types (e.g. saved-card TOKEN) are acknowledged and ignored
    if (req.body?.type !== "TRANSACTION" || !obj) {
      return res.status(200).json({ received: true });
    }

    if (!verifyPaymobHmac(obj, req.query.hmac)) {
      return res.status(401).json({ success: false, message: "Invalid HMAC signature" });
    }

    // special_reference from the intention comes back as merchant_order_id
    const orderNumber = obj.order?.merchant_order_id;
    if (!orderNumber) {
      return res.status(200).json({ received: true });
    }

    const order = await Order.findOne({ orderNumber, paymentMethod: "paymob" });
    if (!order) {
      return res.status(200).json({ received: true });
    }

    // Only settle the initial payment; refunds/voids are handled manually for now
    if (obj.is_refund || obj.is_void) {
      return res.status(200).json({ received: true });
    }

    if (obj.success === true) {
      if (order.paymentStatus !== "paid") {
        order.paymentStatus = "paid";
        order.paymob.transactionId = String(obj.id ?? "");
        order.paymob.orderId = String(obj.order?.id ?? order.paymob.orderId ?? "");
        await order.save();

        // The "sale" ledger entry (what the platform owes each vendor) is
        // booked at delivery, not here -- see updateOrderStatus. Payment
        // success alone doesn't finalize the sale (a paid order can still
        // be cancelled/refunded before it ships).

        // Customer, admin, and seller emails go out only once payment is confirmed
        sendOrderNotifications(order);
      }
    } else if (order.paymentStatus !== "paid") {
      // Declined attempt — the customer may still retry within the checkout session
      order.paymentStatus = "failed";
      await order.save();
    }

    return res.status(200).json({ received: true });
  } catch (error) {
    next(error);
  }
};
