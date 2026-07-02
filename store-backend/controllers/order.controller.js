import Order from "../models/order.model.js";
import Product from "../models/product.model.js";
import { sendOrderConfirmation, sendSellerNotification, sendAdminNotification } from "../utils/mailer.js";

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

    // Fire all notification emails without blocking the response
    Promise.allSettled([
      sendOrderConfirmation(order),
      Product.find({ _id: { $in: items.map((i) => i.product) } })
        .populate("store", "name")
        .then((products) => {
          const enrichedItems = items.map((item) => {
            const product = products.find(
              (p) => String(p._id) === String(item.product)
            );
            return { ...item.toObject?.() ?? item, storeName: product?.store?.name || "" };
          });
          return sendAdminNotification(order, enrichedItems);
        }),
      // Look up each unique seller and notify them of their items
      Product.find({ _id: { $in: items.map((i) => i.product) } })
        .populate("seller", "name email")
        .populate("store", "name")
        .then((products) => {
          // Group order items by seller email, attaching store name to each item
          const sellerMap = new Map();
          for (const product of products) {
            if (!product.seller?.email) continue;
            const orderItem = items.find(
              (i) => String(i.product) === String(product._id)
            );
            if (!orderItem) continue;
            const key = product.seller.email;
            if (!sellerMap.has(key)) {
              sellerMap.set(key, { name: product.seller.name, items: [] });
            }
            sellerMap.get(key).items.push({
              ...orderItem.toObject?.() ?? orderItem,
              storeName: product.store?.name || "",
            });
          }
          return Promise.allSettled(
            [...sellerMap.entries()].map(([email, { name, items: sellerItems }]) =>
              sendSellerNotification(name, email, sellerItems, order)
            )
          );
        }),
    ]).then((results) => {
      results.forEach((r) => {
        if (r.status === "rejected")
          console.error("Notification email failed:", r.reason?.message);
      });
    });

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
