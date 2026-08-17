import mongoose from "mongoose";
import Settlement from "../models/settlement.model.js";
import Order from "../models/order.model.js";
import Store from "../models/store.model.js";

// Unlimited aggregate for the actual balance (never derive money totals
// from a capped, sorted `.find()` -- a busy store would silently undercount
// once it has more history than the display limit). "sale"/"service_fee"
// only count while still pending (settling them is what retires them);
// "adjustment" is a signed, always-settled correction that permanently
// shifts the balance the moment it's recorded.
const getStoreBalanceSummary = async (storeId) => {
  const objectId = new mongoose.Types.ObjectId(String(storeId));

  const [pendingRows, adjustmentRows] = await Promise.all([
    Settlement.aggregate([
      { $match: { store: objectId, status: "pending" } },
      { $group: { _id: "$type", total: { $sum: "$amount" } } },
    ]),
    Settlement.aggregate([
      { $match: { store: objectId, type: "adjustment" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
  ]);

  const pendingSale = pendingRows.find((r) => r._id === "sale")?.total || 0;
  const pendingFee = pendingRows.find((r) => r._id === "service_fee")?.total || 0;
  const adjustmentsNet = adjustmentRows[0]?.total || 0;

  const owedToStore = pendingSale + Math.max(adjustmentsNet, 0);
  const owedByStore = pendingFee + Math.max(-adjustmentsNet, 0);

  return { owedToStore, owedByStore, netBalance: owedToStore - owedByStore };
};

// Settles whole pending entries of one type, oldest first, up to
// `requestedAmount` (or every pending entry, if omitted) -- never splits a
// single order's entry, so an amount that doesn't land on an entry
// boundary settles as much as fits in full and leaves the remainder
// pending. Returns null if there's nothing to settle or the amount is too
// small to cover even the oldest entry.
const settlePendingByType = async (storeId, type, requestedAmount, { userId, reference, note }) => {
  const pending = await Settlement.find({ store: storeId, type, status: "pending" }).sort({
    createdAt: 1,
  });
  if (!pending.length) return null;

  const totalPending = pending.reduce((sum, e) => sum + e.amount, 0);
  const cap =
    requestedAmount === undefined || requestedAmount === null || requestedAmount === ""
      ? totalPending
      : Number(requestedAmount);

  if (!Number.isFinite(cap) || cap <= 0) return null;

  const toSettle = [];
  let remaining = cap;
  for (const entry of pending) {
    if (entry.amount > remaining) break;
    toSettle.push(entry);
    remaining -= entry.amount;
  }
  if (!toSettle.length) return null;

  const settledAmount = toSettle.reduce((sum, e) => sum + e.amount, 0);
  const settledAt = new Date();

  await Settlement.updateMany(
    { _id: { $in: toSettle.map((e) => e._id) } },
    { $set: { status: "settled", settledAt, settledBy: userId, reference, note } }
  );

  return { settledAmount, seller: pending[0].seller, settledAt };
};

// Shared by the admin store-detail view and the seller's own balance page.
const buildStoreBalance = async (storeId) => {
  const [summary, entries] = await Promise.all([
    getStoreBalanceSummary(storeId),
    Settlement.find({ store: storeId }).sort({ createdAt: -1 }).limit(200),
  ]);

  return { summary, entries };
};

// Platform-wide finance overview for the admin dashboard: revenue
// recognition (from Orders directly -- fee revenue counts as earned once
// an order is delivered, pending before that) plus every store with an
// outstanding settlement balance (from the ledger).
export const getAdminSettlementsOverview = async (req, res, next) => {
  try {
    const [revenueRows, byStore] = await Promise.all([
      Order.aggregate([
        { $match: { status: { $ne: "cancelled" } } },
        {
          $group: {
            _id: { $cond: [{ $eq: ["$status", "delivered"] }, "earned", "pending"] },
            total: { $sum: "$serviceFee" },
          },
        },
      ]),
      Settlement.aggregate([
        { $match: { $or: [{ status: "pending" }, { type: "adjustment" }] } },
        {
          $group: {
            _id: "$store",
            seller: { $first: "$seller" },
            pendingSale: {
              $sum: { $cond: [{ $eq: ["$type", "sale"] }, "$amount", 0] },
            },
            pendingFee: {
              $sum: { $cond: [{ $eq: ["$type", "service_fee"] }, "$amount", 0] },
            },
            adjustments: {
              $sum: { $cond: [{ $eq: ["$type", "adjustment"] }, "$amount", 0] },
            },
          },
        },
        {
          $addFields: {
            owedToStore: { $add: ["$pendingSale", { $max: ["$adjustments", 0] }] },
            owedByStore: {
              $add: ["$pendingFee", { $max: [{ $multiply: ["$adjustments", -1] }, 0] }],
            },
          },
        },
        { $addFields: { netBalance: { $subtract: ["$owedToStore", "$owedByStore"] } } },
        { $match: { netBalance: { $ne: 0 } } },
        {
          $lookup: {
            from: "stores",
            localField: "_id",
            foreignField: "_id",
            as: "store",
          },
        },
        { $unwind: "$store" },
        {
          $lookup: {
            from: "users",
            localField: "seller",
            foreignField: "_id",
            as: "sellerUser",
          },
        },
        { $unwind: { path: "$sellerUser", preserveNullAndEmptyArrays: true } },
        {
          $project: {
            _id: 0,
            store: { _id: "$store._id", name: "$store.name", nameAr: "$store.nameAr", slug: "$store.slug" },
            seller: { _id: "$sellerUser._id", name: "$sellerUser.name", email: "$sellerUser.email" },
            owedToStore: 1,
            owedByStore: 1,
            netBalance: 1,
          },
        },
        { $sort: { netBalance: -1 } },
      ]),
    ]);

    const revenueEarned = revenueRows.find((r) => r._id === "earned")?.total || 0;
    const revenuePending = revenueRows.find((r) => r._id === "pending")?.total || 0;
    const owedToStores = byStore.reduce((sum, s) => sum + s.owedToStore, 0);
    const owedByStores = byStore.reduce((sum, s) => sum + s.owedByStore, 0);

    return res.status(200).json({
      success: true,
      totals: { revenueEarned, revenuePending, owedToStores, owedByStores },
      byStore,
    });
  } catch (error) {
    next(error);
  }
};

// Admin drill-down into one vendor's balance + entry history
export const getStoreSettlements = async (req, res, next) => {
  try {
    const { storeId } = req.params;
    const { summary, entries } = await buildStoreBalance(storeId);
    return res.status(200).json({ success: true, summary, entries });
  } catch (error) {
    next(error);
  }
};

// Records a payout to this store. Any pending "service_fee" debt (COD fees
// the store still owes) is offset automatically against the payout first --
// the vendor never has to separately wire that back, and the admin never
// has to run two actions for one settlement cycle. Only the net remainder
// is what's recorded as actually paid out.
export const recordPayout = async (req, res, next) => {
  try {
    const { storeId } = req.params;
    const { amount, reference = "", note = "" } = req.body;

    const [pendingSale, pendingFee] = await Promise.all([
      Settlement.find({ store: storeId, type: "sale", status: "pending" }).sort({ createdAt: 1 }),
      Settlement.find({ store: storeId, type: "service_fee", status: "pending" }).sort({
        createdAt: 1,
      }),
    ]);

    const grossAvailable = pendingSale.reduce((sum, e) => sum + e.amount, 0);
    const feeAvailable = pendingFee.reduce((sum, e) => sum + e.amount, 0);
    const netAvailable = grossAvailable - feeAvailable;

    if (netAvailable <= 0) {
      return res.status(400).json({
        success: false,
        message:
          "Nothing to pay out for this store -- its pending cash-on-delivery fees outweigh what's pending",
      });
    }

    const requestedNet =
      amount === undefined || amount === null || amount === "" ? netAvailable : Number(amount);

    if (!Number.isFinite(requestedNet) || requestedNet <= 0 || requestedNet > netAvailable) {
      return res.status(400).json({ success: false, message: "Invalid payout amount" });
    }

    // Settle whole "sale" entries, oldest first, up to the gross value that
    // nets to the requested amount once the full fee offset is subtracted.
    const grossTarget = requestedNet + feeAvailable;
    const saleToSettle = [];
    let remaining = grossTarget;
    for (const entry of pendingSale) {
      if (entry.amount > remaining) break;
      saleToSettle.push(entry);
      remaining -= entry.amount;
    }

    if (!saleToSettle.length) {
      return res
        .status(400)
        .json({ success: false, message: "Amount is smaller than the oldest pending sale" });
    }

    const grossSettled = saleToSettle.reduce((sum, e) => sum + e.amount, 0);
    const netSettled = grossSettled - feeAvailable;
    const settledAt = new Date();
    const seller = pendingSale[0].seller;

    await Promise.all([
      Settlement.updateMany(
        { _id: { $in: saleToSettle.map((e) => e._id) } },
        { $set: { status: "settled", settledAt, settledBy: req.user._id, reference, note } }
      ),
      pendingFee.length
        ? Settlement.updateMany(
            { _id: { $in: pendingFee.map((e) => e._id) } },
            {
              $set: {
                status: "settled",
                settledAt,
                settledBy: req.user._id,
                reference,
                note: "Offset against payout" + (note ? ` -- ${note}` : ""),
              },
            }
          )
        : Promise.resolve(),
    ]);

    await Settlement.create({
      store: storeId,
      seller,
      type: "payout",
      amount: netSettled,
      status: "settled",
      settledAt,
      settledBy: req.user._id,
      reference,
      note,
    });

    return res.status(200).json({ success: true, amount: netSettled, feeOffset: feeAvailable });
  } catch (error) {
    next(error);
  }
};

// Records cash collected from this store -- settles pending "service_fee"
// entries (oldest first, up to the given amount or all of them) and
// leaves a "collection" line as the paper trail.
export const recordCollection = async (req, res, next) => {
  try {
    const { storeId } = req.params;
    const { amount, reference = "", note = "" } = req.body;

    const result = await settlePendingByType(storeId, "service_fee", amount, {
      userId: req.user._id,
      reference,
      note,
    });
    if (!result) {
      return res.status(400).json({
        success: false,
        message: "Nothing to collect from this store at that amount",
      });
    }

    await Settlement.create({
      store: storeId,
      seller: result.seller,
      type: "collection",
      amount: result.settledAmount,
      status: "settled",
      settledAt: result.settledAt,
      settledBy: req.user._id,
      reference,
      note,
    });

    return res.status(200).json({ success: true, amount: result.settledAmount });
  } catch (error) {
    next(error);
  }
};

// Freestanding manual correction. Not tied to an order -- amount is
// signed (+ raises what's owed to the store, - raises what the store owes)
// and a note is mandatory since this bypasses the normal order trail.
export const recordAdjustment = async (req, res, next) => {
  try {
    const { storeId } = req.params;
    const { amount, note = "" } = req.body;
    const numericAmount = Number(amount);

    if (!note.trim()) {
      return res.status(400).json({ success: false, message: "A note is required for adjustments" });
    }
    if (!Number.isFinite(numericAmount) || numericAmount === 0) {
      return res.status(400).json({ success: false, message: "A non-zero amount is required" });
    }

    // Any existing entry tells us who the store's seller is without an
    // extra Store lookup; fall back to one if this store has no history yet.
    const anyEntry = await Settlement.findOne({ store: storeId });
    let seller = anyEntry?.seller;
    if (!seller) {
      const store = await Store.findById(storeId).select("owner");
      seller = store?.owner;
    }
    if (!seller) {
      return res.status(404).json({ success: false, message: "Store not found" });
    }

    const entry = await Settlement.create({
      store: storeId,
      seller,
      type: "adjustment",
      amount: numericAmount,
      status: "settled",
      settledAt: new Date(),
      settledBy: req.user._id,
      note,
    });

    return res.status(200).json({ success: true, entry });
  } catch (error) {
    next(error);
  }
};

// Seller's own balance -- scoped to their own store only
export const getMyBalance = async (req, res, next) => {
  try {
    const storeId = req.user.store?._id || req.user.store;
    if (!storeId) {
      return res.status(400).json({ success: false, message: "You do not have a store" });
    }

    const storeObjectId = new mongoose.Types.ObjectId(String(storeId));

    const [{ summary, entries }, pendingOrders] = await Promise.all([
      buildStoreBalance(storeId),
      // Sum just this store's own feeShare per order (not the whole
      // order's serviceFee), so a multi-vendor order doesn't double-count
      // the fee against every store that happens to share it.
      Order.aggregate([
        { $match: { "items.store": storeObjectId, status: { $nin: ["delivered", "cancelled"] } } },
        {
          $addFields: {
            storeFeeShare: {
              $sum: {
                $map: {
                  input: {
                    $filter: {
                      input: "$commission",
                      as: "c",
                      cond: { $eq: ["$$c.store", storeObjectId] },
                    },
                  },
                  as: "c",
                  in: "$$c.feeShare",
                },
              },
            },
          },
        },
        { $group: { _id: null, count: { $sum: 1 }, fees: { $sum: "$storeFeeShare" } } },
      ]),
    ]);

    return res.status(200).json({
      success: true,
      summary,
      entries,
      pending: {
        count: pendingOrders[0]?.count || 0,
        fees: pendingOrders[0]?.fees || 0,
      },
    });
  } catch (error) {
    next(error);
  }
};
