import Order from "../models/order.model.js";
import Product from "../models/product.model.js";
import { sendOrderConfirmation } from "../utils/mailer.js";

export const placeOrder = async (req, res, next) => {
  try {
    const { items, customer, address, paymentMethod } = req.body;

    if (!items?.length) {
      return res.status(400).json({ success: false, message: "Order has no items" });
    }
    if (!customer?.fullName || !customer?.email || !customer?.phone) {
      return res.status(400).json({ success: false, message: "Customer info is required" });
    }
    if (!address?.governorate || !address?.city || !address?.street) {
      return res.status(400).json({ success: false, message: "Delivery address is required" });
    }

    // Atomically decrement stock for each item; roll back on failure
    const decremented = [];

    for (const item of items) {
      const updated = await Product.findOneAndUpdate(
        { _id: item.product, stock: { $gte: item.qty }, isActive: true },
        { $inc: { stock: -item.qty, salesCount: item.qty } }
      );

      if (!updated) {
        // Roll back all previously decremented products
        for (const d of decremented) {
          await Product.findByIdAndUpdate(d.id, {
            $inc: { stock: d.qty, salesCount: -d.qty },
          });
        }
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for: ${item.name}`,
        });
      }

      decremented.push({ id: item.product, qty: item.qty });
    }

    const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);

    const order = await Order.create({
      items,
      customer,
      address,
      total,
      paymentMethod: paymentMethod || "cod",
    });

    // Send confirmation email without blocking the response
    sendOrderConfirmation(order).catch((err) =>
      console.error("Failed to send order confirmation email:", err.message)
    );

    return res.status(201).json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

export const getOrders = async (req, res, next) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: orders.length, orders });
  } catch (error) {
    next(error);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }
    return res.status(200).json({ success: true, order });
  } catch (error) {
    next(error);
  }
};
