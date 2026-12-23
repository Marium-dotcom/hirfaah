import mongoose from "mongoose";
import Order from "../models/order.model.js";
import Product from "../models/product.model.js";
import Store from "../models/store.model.js";
import {
  sendOrderReceived,
  sendSellerNotification,
  sendAdminNotification,
  sendOrderStatusUpdate,
  sendReviewRequest,
  sendDeliveryReportNotification,
} from "../utils/mailer.js";
import { isPaymobConfigured, createPaymobIntention } from "../utils/paymob.js";
import { calculateServiceFee, allocateServiceFee } from "../utils/commission.js";
import { createDeliveryLedgerEntries } from "../utils/settlement.js";
import { signReviewToken } from "../utils/reviewToken.js";
import {
  createOrderNotifications,
  createDeliveryReportNotifications,
} from "./notification.controller.js";

// Fire all order notifications (customer/admin/seller emails + in-app
// notifications for sellers) without blocking
export const sendOrderNotifications = (order) => {
  Promise.allSettled([
    createOrderNotifications(order),
    sendOrderReceived(order),
    Product.find({ _id: { $in: order.items.map((i) => i.product) } })
      .populate("store", "name")
      .then((products) => {
        const enrichedItems = order.items.map((item) => {
          const product = products.find(
            (p) => String(p._id) === String(item.product)
          );
          return { ...item.toObject?.() ?? item, storeName: product?.store?.name || "" };
        });
        return sendAdminNotification(order, enrichedItems);
      }),
    // Look up each unique seller and notify them of their items
    Product.find({ _id: { $in: order.items.map((i) => i.product) } })
      .populate("seller", "name email")
      .populate("store", "name")
      .then((products) => {
        // Group order items by seller email, attaching store name to each item
        const sellerMap = new Map();
        for (const product of products) {
          if (!product.seller?.email) continue;
          const orderItem = order.items.find(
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
        console.error("Order notification failed:", r.reason?.message);
    });
  });
};

// The customer's option picks are the one part of a line the server can't
// read off the product, so they arrive from the client. Match each pick back
// against the product's own option groups and store the product's spelling
// -- a raw client string must never reach a vendor's inbox. Anything that
// doesn't match a real group/value is dropped.
const resolveSelectedOptions = (product, selected) => {
  if (!Array.isArray(selected) || !product.options?.length) return [];

  return selected
    .map((sel) => {
      const group = product.options.find(
        (o) => o.name === String(sel?.name ?? "").trim()
      );
      const match = group?.values.find(
        (v) => v.value === String(sel?.value ?? "").trim()
      );
      if (!match) return null;

      return {
        name: group.name,
        nameAr: group.nameAr || "",
        value: match.value,
        valueAr: match.valueAr || "",
      };
    })
    .filter(Boolean);
};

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

    const method = paymentMethod === "paymob" ? "paymob" : "cod";
    if (method === "paymob" && !isPaymobConfigured()) {
      return res.status(400).json({
        success: false,
        message: "Online payment is not available right now",
      });
    }

    // Atomically decrement stock for each item; roll back on failure.
    // Build order items from the server-side product (store, seller, price)
    // instead of trusting client-sent values.
    const decremented = [];
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findOneAndUpdate(
        { _id: item.product, stock: { $gte: item.qty }, isActive: true },
        { $inc: { stock: -item.qty, salesCount: item.qty } }
      );

      if (!product) {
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

      orderItems.push({
        product: product._id,
        store: product.store,
        seller: product.seller,
        name: product.name,
        nameAr: product.nameAr || "",
        slug: product.slug,
        price: product.price,
        qty: item.qty,
        image: product.images?.[0]?.url || item.image || "",
        selectedOptions: resolveSelectedOptions(product, item.selectedOptions),
      });
    }

    const total = orderItems.reduce((sum, i) => sum + i.price * i.qty, 0);

    // Snapshot each store's shipping price now, so later edits to a store's
    // shippingPrice never change what this order was quoted
    const storeIds = [...new Set(orderItems.map((i) => String(i.store)))];
    const stores = await Store.find({ _id: { $in: storeIds } }).select("shippingPrice");
    const shipping = storeIds.map((storeId) => ({
      store: storeId,
      price:
        stores.find((s) => String(s._id) === storeId)?.shippingPrice || 0,
    }));
    const shippingTotal = shipping.reduce((sum, s) => sum + s.price, 0);

    // Service fee is tiered on the whole order's value (items + shipping),
    // then split across the stores present in the order proportionally to
    // each store's own subtotal + shipping -- see utils/commission.js.
    const orderBase = total + shippingTotal;
    const { rate, flatFee, serviceFee } = calculateServiceFee(orderBase);

    const storeBases = storeIds.map((storeId) => {
      const itemsBase = orderItems
        .filter((i) => String(i.store) === storeId)
        .reduce((sum, i) => sum + i.price * i.qty, 0);
      const shippingBase =
        shipping.find((s) => String(s.store) === storeId)?.price || 0;
      return { store: storeId, base: itemsBase + shippingBase };
    });
    const commission = allocateServiceFee(storeBases, serviceFee);

    const order = await Order.create({
      items: orderItems,
      shipping,
      shippingTotal,
      customer,
      address,
      total,
      serviceFee,
      commissionRate: rate,
      commissionFlatFee: flatFee,
      commission,
      paymentMethod: method,
      paymentStatus: method === "paymob" ? "pending" : "unpaid",
    });

    if (method === "paymob") {
      try {
        const intention = await createPaymobIntention(order);

        order.paymob.intentionId = String(intention.intentionId ?? "");
        order.paymob.orderId = String(intention.paymobOrderId ?? "");
        await order.save();

        // Notifications are deferred until the webhook confirms payment
        return res.status(201).json({
          success: true,
          order,
          payment: { url: intention.checkoutUrl },
        });
      } catch (err) {
        console.error("Paymob intention failed:", err.message);

        // Roll back stock and remove the order so the customer can retry
        for (const d of decremented) {
          await Product.findByIdAndUpdate(d.id, {
            $inc: { stock: d.qty, salesCount: -d.qty },
          });
        }
        await Order.findByIdAndDelete(order._id);

        return res.status(502).json({
          success: false,
          message:
            "Failed to start online payment. Please try again or choose cash on delivery.",
        });
      }
    }

    // COD: confirm immediately and fire notification emails without blocking
    sendOrderNotifications(order);

    return res.status(201).json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

export const getOrders = async (req, res, next) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 20, 100);
    const page = Math.max(Number(req.query.page) || 1, 1);

    const total = await Order.countDocuments();

    const orders = await Order.find()
      .populate("items.store", "name nameAr slug")
      .populate("deliveryReports.store", "name nameAr slug")
      .populate("deliveryReports.seller", "name email")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return res.status(200).json({
      success: true,
      count: orders.length,
      total,
      page,
      pages: Math.max(Math.ceil(total / limit), 1),
      orders,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyStoreOrders = async (req, res, next) => {
  try {
    const storeId = req.user.store?._id || req.user.store;
    if (!storeId) {
      return res.status(400).json({ success: false, message: "You do not have a store" });
    }

    const limit = Math.min(Number(req.query.limit) || 20, 100);
    const page = Math.max(Number(req.query.page) || 1, 1);

    const filter = { "items.store": storeId };
    const total = await Order.countDocuments(filter);

    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    // Only expose this store's line items, with a per-store subtotal. Shipping
    // comes from the snapshot taken when the order was placed, not the store's
    // current shippingPrice, so past orders keep the price they were quoted.
    const storeOrders = orders.map((order) => {
      const doc = order.toObject();
      doc.items = doc.items.filter((i) => String(i.store) === String(storeId));
      doc.storeSubtotal = doc.items.reduce((sum, i) => sum + i.price * i.qty, 0);
      doc.shippingPrice =
        doc.shipping?.find((s) => String(s.store) === String(storeId))?.price || 0;
      doc.storeTotal = doc.storeSubtotal + doc.shippingPrice;
      // Only this store's own delivery report -- what other stores told the
      // admin about their part of a shared order is none of their business
      doc.deliveryReport =
        doc.deliveryReports?.find((r) => String(r.store) === String(storeId)) || null;
      delete doc.deliveryReports;
      return doc;
    });

    return res.status(200).json({
      success: true,
      count: storeOrders.length,
      total,
      page,
      pages: Math.max(Math.ceil(total / limit), 1),
      orders: storeOrders,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyStoreStats = async (req, res, next) => {
  try {
    const rawStoreId = req.user.store?._id || req.user.store;
    if (!rawStoreId) {
      return res.status(400).json({ success: false, message: "You do not have a store" });
    }

    const storeId = new mongoose.Types.ObjectId(String(rawStoreId));

    const since = new Date();
    since.setDate(since.getDate() - 29);
    since.setHours(0, 0, 0, 0);

    const [stats] = await Order.aggregate([
      { $match: { "items.store": storeId } },
      {
        $addFields: {
          storeItems: {
            $filter: {
              input: "$items",
              as: "item",
              cond: { $eq: ["$$item.store", storeId] },
            },
          },
        },
      },
      {
        $addFields: {
          storeTotal: {
            $sum: {
              $map: {
                input: "$storeItems",
                as: "item",
                in: { $multiply: ["$$item.price", "$$item.qty"] },
              },
            },
          },
          storeQty: { $sum: "$storeItems.qty" },
        },
      },
      {
        $facet: {
          totals: [
            {
              $group: {
                _id: null,
                orders: { $sum: 1 },
                revenue: {
                  $sum: {
                    $cond: [{ $eq: ["$status", "cancelled"] }, 0, "$storeTotal"],
                  },
                },
                itemsSold: {
                  $sum: {
                    $cond: [{ $eq: ["$status", "cancelled"] }, 0, "$storeQty"],
                  },
                },
                pending: {
                  $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] },
                },
              },
            },
          ],
          byStatus: [{ $group: { _id: "$status", count: { $sum: 1 } } }],
          daily: [
            {
              $match: {
                createdAt: { $gte: since },
                status: { $ne: "cancelled" },
              },
            },
            {
              $group: {
                _id: {
                  $dateToString: {
                    format: "%Y-%m-%d",
                    date: "$createdAt",
                    timezone: "Africa/Cairo",
                  },
                },
                revenue: { $sum: "$storeTotal" },
                orders: { $sum: 1 },
              },
            },
            { $sort: { _id: 1 } },
          ],
          topProducts: [
            { $match: { status: { $ne: "cancelled" } } },
            { $unwind: "$storeItems" },
            {
              $group: {
                _id: "$storeItems.product",
                name: { $first: "$storeItems.name" },
                nameAr: { $first: "$storeItems.nameAr" },
                qty: { $sum: "$storeItems.qty" },
                revenue: {
                  $sum: { $multiply: ["$storeItems.price", "$storeItems.qty"] },
                },
              },
            },
            { $sort: { revenue: -1 } },
            { $limit: 5 },
          ],
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totals: stats.totals[0] || { orders: 0, revenue: 0, itemsSold: 0, pending: 0 },
        byStatus: stats.byStatus,
        daily: stats.daily,
        topProducts: stats.topProducts,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminStats = async (req, res, next) => {
  try {
    const since = new Date();
    since.setDate(since.getDate() - 29);
    since.setHours(0, 0, 0, 0);

    const [stats] = await Order.aggregate([
      {
        $facet: {
          totals: [
            {
              $group: {
                _id: null,
                orders: { $sum: 1 },
                revenue: {
                  $sum: {
                    $cond: [{ $eq: ["$status", "cancelled"] }, 0, "$total"],
                  },
                },
                itemsSold: {
                  $sum: {
                    $cond: [
                      { $eq: ["$status", "cancelled"] },
                      0,
                      { $sum: "$items.qty" },
                    ],
                  },
                },
                pending: {
                  $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] },
                },
              },
            },
          ],
          byStatus: [{ $group: { _id: "$status", count: { $sum: 1 } } }],
          daily: [
            {
              $match: {
                createdAt: { $gte: since },
                status: { $ne: "cancelled" },
              },
            },
            {
              $group: {
                _id: {
                  $dateToString: {
                    format: "%Y-%m-%d",
                    date: "$createdAt",
                    timezone: "Africa/Cairo",
                  },
                },
                revenue: { $sum: "$total" },
                orders: { $sum: 1 },
              },
            },
            { $sort: { _id: 1 } },
          ],
          topProducts: [
            { $match: { status: { $ne: "cancelled" } } },
            { $unwind: "$items" },
            {
              $group: {
                _id: "$items.product",
                name: { $first: "$items.name" },
                nameAr: { $first: "$items.nameAr" },
                qty: { $sum: "$items.qty" },
                revenue: {
                  $sum: { $multiply: ["$items.price", "$items.qty"] },
                },
              },
            },
            { $sort: { revenue: -1 } },
            { $limit: 5 },
          ],
          topStores: [
            { $match: { status: { $ne: "cancelled" } } },
            { $unwind: "$items" },
            { $match: { "items.store": { $ne: null } } },
            {
              $group: {
                _id: "$items.store",
                revenue: {
                  $sum: { $multiply: ["$items.price", "$items.qty"] },
                },
                qty: { $sum: "$items.qty" },
                orderIds: { $addToSet: "$_id" },
              },
            },
            { $addFields: { orders: { $size: "$orderIds" } } },
            { $sort: { revenue: -1 } },
            { $limit: 5 },
            {
              $lookup: {
                from: "stores",
                localField: "_id",
                foreignField: "_id",
                as: "store",
              },
            },
            {
              $unwind: { path: "$store", preserveNullAndEmptyArrays: true },
            },
            {
              $project: {
                revenue: 1,
                qty: 1,
                orders: 1,
                name: "$store.name",
                nameAr: "$store.nameAr",
              },
            },
          ],
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totals: stats.totals[0] || { orders: 0, revenue: 0, itemsSold: 0, pending: 0 },
        byStatus: stats.byStatus,
        daily: stats.daily,
        topProducts: stats.topProducts,
        topStores: stats.topStores,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Statuses a seller is allowed to set on their own orders
const SELLER_ALLOWED_STATUSES = ["confirmed", "cancelled"];

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowedStatuses = Order.schema.path("status").enumValues;

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed: ${allowedStatuses.join(", ")}`,
      });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    // Sellers may only update orders containing items from their own store
    if (req.user.role === "seller") {
      const storeId = req.user.store?._id || req.user.store;
      if (!storeId) {
        return res.status(400).json({ success: false, message: "You do not have a store" });
      }
      const ownsItem = order.items.some((i) => String(i.store) === String(storeId));
      if (!ownsItem) {
        return res.status(403).json({
          success: false,
          message: "You are not allowed to update this order",
        });
      }

      // A seller decides once, while the order is still pending. Once it is
      // confirmed or cancelled the decision is final for them, and shipped/
      // delivered belong to the admin — only an admin can change it further.
      if (order.status !== "pending") {
        return res.status(403).json({
          success: false,
          message: `This order is already ${order.status} and can no longer be updated`,
        });
      }

      // Sellers may only confirm or cancel. "pending" is the state an order
      // starts in, and shipped/delivered stay with the admin.
      if (!SELLER_ALLOWED_STATUSES.includes(status)) {
        return res.status(403).json({
          success: false,
          message: `Sellers may only set an order to: ${SELLER_ALLOWED_STATUSES.join(", ")}`,
        });
      }
    }

    const statusChanged = order.status !== status;
    order.status = status;
    await order.save();

    // Both payment methods finalize their ledger entry here, once the sale
    // is final -- COD books what the store owes back (they already hold
    // the fee in cash), online books what the platform owes the store
    // (the gateway already holds their share). Awaited (not
    // fire-and-forget) because this is a financial record, not a notice --
    // a failure here should surface as a 500, not vanish silently.
    if (statusChanged && status === "delivered") {
      await createDeliveryLedgerEntries(order);
    }

    // Notify the customer without blocking the response.
    // On delivery, the review request email doubles as the delivery notice.
    if (statusChanged) {
      if (status === "delivered") {
        const clientUrl =
          process.env.CLIENT_URL ||
          (process.env.NODE_ENV === "production"
            ? "https://hirfaah.com"
            : "http://localhost:3000");
        const reviewUrl = `${clientUrl}/review?token=${signReviewToken(order._id)}`;

        sendReviewRequest(order, reviewUrl).catch((err) =>
          console.error("Review request email failed:", err?.message)
        );
      } else {
        sendOrderStatusUpdate(order).catch((err) =>
          console.error("Status update email failed:", err?.message)
        );
      }
    }

    return res.status(200).json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

// Order states in which a seller still has something to report. Before
// confirmation there is nothing to deliver yet, and once the admin has
// settled the order as delivered or cancelled the question is closed.
const REPORTABLE_STATUSES = ["confirmed", "shipped"];

// A seller tells the admin whether their part of the order reached the
// customer. This is a message to the admin, not a status change -- the
// order's `status`, the customer's emails and the settlement ledger all
// stay with the admin, who acts on the report from the dashboard.
export const reportOrderDelivery = async (req, res, next) => {
  try {
    const { status, note } = req.body;

    if (!["delivered", "not_delivered"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid report. Allowed: delivered, not_delivered",
      });
    }

    const storeId = req.user.store?._id || req.user.store;
    if (!storeId) {
      return res
        .status(400)
        .json({ success: false, message: "You do not have a store" });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    const ownsItem = order.items.some((i) => String(i.store) === String(storeId));
    if (!ownsItem) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to report on this order",
      });
    }

    if (!REPORTABLE_STATUSES.includes(order.status)) {
      return res.status(403).json({
        success: false,
        message:
          order.status === "pending"
            ? "Confirm this order before reporting on its delivery"
            : `This order is already ${order.status} and no longer needs a delivery report`,
      });
    }

    const existing = order.deliveryReports.find(
      (r) => String(r.store) === String(storeId)
    );

    // Re-sending the same verdict would only mail the admin twice. Flipping
    // it (a failed attempt that later succeeded) is the case worth reporting.
    if (existing?.status === status) {
      return res.status(400).json({
        success: false,
        message: `You have already reported this order as ${status.replace("_", " ")}`,
      });
    }

    const seller = order.items.find(
      (i) => String(i.store) === String(storeId)
    ).seller;

    const report = {
      store: storeId,
      seller,
      status,
      note: typeof note === "string" ? note.trim().slice(0, 500) : "",
      reportedAt: new Date(),
    };

    if (existing) {
      Object.assign(existing, report);
    } else {
      order.deliveryReports.push(report);
    }

    await order.save();

    const storeName = req.user.store?.name || "";

    // Admin-only: in-app notification for every admin plus one email.
    // Fire-and-forget -- a mail failure must not lose the saved report.
    Promise.allSettled([
      createDeliveryReportNotifications(order, report, storeName),
      sendDeliveryReportNotification(order, report, storeName, req.user.name),
    ]).then((results) => {
      results.forEach((r) => {
        if (r.status === "rejected")
          console.error("Delivery report notification failed:", r.reason?.message);
      });
    });

    return res.status(200).json({ success: true, report });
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
