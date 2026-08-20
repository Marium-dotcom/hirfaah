import Notification from "../models/notification.model.js";
import User from "../models/user.model.js";

// Create an in-app notification for each unique seller with items in the order.
// Order items already carry the seller id, so no product lookup is needed.
export const createOrderNotifications = async (order) => {
  const bySeller = new Map();

  for (const item of order.items) {
    if (!item.seller) continue;
    const key = String(item.seller);
    if (!bySeller.has(key)) {
      bySeller.set(key, { itemsCount: 0, total: 0 });
    }
    const entry = bySeller.get(key);
    entry.itemsCount += 1;
    entry.total += item.price * item.qty;
  }

  if (bySeller.size === 0) return;

  await Notification.insertMany(
    [...bySeller.entries()].map(([seller, { itemsCount, total }]) => ({
      user: seller,
      type: "order",
      order: order._id,
      orderNumber: order.orderNumber,
      itemsCount,
      total,
    }))
  );
};

// A seller's delivery report goes to the admins and nobody else -- the
// customer is only told once an admin sets the order's real status. Every
// active admin gets their own in-app notification so whoever opens the
// dashboard first sees it.
export const createDeliveryReportNotifications = async (order, report, storeName) => {
  const admins = await User.find({ role: "admin", isActive: true }).select("_id");
  if (!admins.length) return;

  await Notification.insertMany(
    admins.map((admin) => ({
      user: admin._id,
      type: "delivery_report",
      order: order._id,
      orderNumber: order.orderNumber,
      deliveryStatus: report.status,
      storeName,
      note: report.note || "",
    }))
  );
};

export const getMyNotifications = async (req, res, next) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 10, 50);
    const page = Math.max(Number(req.query.page) || 1, 1);

    const [total, unreadCount, notifications] = await Promise.all([
      Notification.countDocuments({ user: req.user._id }),
      Notification.countDocuments({ user: req.user._id, read: false }),
      Notification.find({ user: req.user._id })
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
    ]);

    return res.status(200).json({
      success: true,
      count: notifications.length,
      total,
      unreadCount,
      page,
      pages: Math.max(Math.ceil(total / limit), 1),
      notifications,
    });
  } catch (error) {
    next(error);
  }
};

export const getUnreadCount = async (req, res, next) => {
  try {
    const unreadCount = await Notification.countDocuments({
      user: req.user._id,
      read: false,
    });
    return res.status(200).json({ success: true, unreadCount });
  } catch (error) {
    next(error);
  }
};

export const markNotificationRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { read: true },
      { new: true }
    );

    if (!notification) {
      return res
        .status(404)
        .json({ success: false, message: "Notification not found" });
    }

    return res.status(200).json({ success: true, notification });
  } catch (error) {
    next(error);
  }
};

export const markAllNotificationsRead = async (req, res, next) => {
  try {
    await Notification.updateMany(
      { user: req.user._id, read: false },
      { read: true }
    );
    return res.status(200).json({ success: true });
  } catch (error) {
    next(error);
  }
};
