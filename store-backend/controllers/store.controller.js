import Store from "../models/store.model.js";
import User from "../models/user.model.js";
import { sendStoreUpdateNotification, sendStoreApprovalNotification } from "../utils/mailer.js";

const slugify = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

export const createStore = async (req, res) => {
  try {
    const userId = req.user._id;

    const existingStore = await Store.findOne({ owner: userId });
    if (existingStore) {
      return res.status(400).json({
        success: false,
        message: "Seller already has a store",
      });
    }

    const {
      name,
      nameAr,
      slug,
      description,
      descriptionAr,
      contactEmail,
      contactPhone,
      address,
      socialLinks,
      shippingPrice,
      policies,
      logo,
      banner,
    } = req.body;

    const finalSlug = slug ? slugify(slug) : slugify(name);

    const slugExists = await Store.findOne({ slug: finalSlug });
    if (slugExists) {
      return res.status(400).json({
        success: false,
        message: "Store slug already exists",
      });
    }

    const store = await Store.create({
      owner: userId,
      name,
      nameAr: nameAr || "",
      slug: finalSlug,
      description,
      descriptionAr: descriptionAr || "",
      contactEmail,
      contactPhone,
      address,
      socialLinks,
      shippingPrice,
      policies,
      logo,
      banner,
    });

    await User.findByIdAndUpdate(userId, { store: store._id });

    const populatedStore = await Store.findById(store._id).populate(
      "owner",
      "name email role"
    );

    res.status(201).json({
      success: true,
      message: "Store created successfully",
      store: populatedStore,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create store",
      error: error.message,
    });
  }
};

export const getMyStore = async (req, res) => {
  try {
    const store = await Store.findOne({ owner: req.user._id }).populate(
      "owner",
      "name email role"
    );

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found",
      });
    }

    res.status(200).json({
      success: true,
      store,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch your store",
      error: error.message,
    });
  }
};

export const getStoreById = async (req, res) => {
  try {
    const store = await Store.findById(req.params.id).populate(
      "owner",
      "name email role"
    );

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found",
      });
    }

    res.status(200).json({
      success: true,
      store,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch store",
      error: error.message,
    });
  }
};

export const getStoreBySlug = async (req, res) => {
  try {
    const store = await Store.findOne({
      slug: req.params.slug,
      isActive: true,
      status: "approved",
    }).populate("owner", "name");

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found",
      });
    }

    res.status(200).json({
      success: true,
      store,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch store",
      error: error.message,
    });
  }
};

export const updateMyStore = async (req, res) => {
  try {
    const store = await Store.findOne({ owner: req.user._id });

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found",
      });
    }

    if (["suspended", "rejected"].includes(store.status)) {
      return res.status(403).json({
        success: false,
        message: `Your store is currently ${store.status} and cannot be updated. Please contact support.`,
      });
    }

    const {
      name,
      nameAr,
      slug,
      description,
      descriptionAr,
      contactEmail,
      contactPhone,
      address,
      socialLinks,
      shippingPrice,
      policies,
      logo,
      banner,
      isFeatured,
    } = req.body;

    if (name !== undefined) store.name = name;
    if (nameAr !== undefined) store.nameAr = nameAr;
    if (description !== undefined) store.description = description;
    if (descriptionAr !== undefined) store.descriptionAr = descriptionAr;
    if (contactEmail !== undefined) store.contactEmail = contactEmail;
    if (contactPhone !== undefined) store.contactPhone = contactPhone;
    if (address !== undefined) store.address = { ...store.address, ...address };
    if (socialLinks !== undefined)
      store.socialLinks = { ...store.socialLinks, ...socialLinks };
    if (shippingPrice !== undefined) store.shippingPrice = shippingPrice;
    if (policies !== undefined)
      store.policies = { ...store.policies, ...policies };
    if (logo !== undefined) store.logo = logo;
    if (banner !== undefined) store.banner = banner;

    if (slug !== undefined || name !== undefined) {
      const nextSlug = slug ? slugify(slug) : slugify(name || store.name);

      const slugExists = await Store.findOne({
        slug: nextSlug,
        _id: { $ne: store._id },
      });

      if (slugExists) {
        return res.status(400).json({
          success: false,
          message: "Store slug already exists",
        });
      }

      store.slug = nextSlug;
    }

    if (req.user.role === "admin" && isFeatured !== undefined) {
      store.isFeatured = isFeatured;
    }

    if (req.user.role !== "admin") {
      store.status = "pending";
    }

    const updatedStore = await store.save();

    if (req.user.role !== "admin") {
      sendStoreUpdateNotification(updatedStore, req.user).catch((err) =>
        console.error("Failed to send store update notification:", err.message)
      );
    }

    res.status(200).json({
      success: true,
      message:
        req.user.role !== "admin"
          ? "Store updated successfully. Your changes are pending admin review."
          : "Store updated successfully",
      store: updatedStore,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update store",
      error: error.message,
    });
  }
};

export const updateStore = async (req, res) => {
  try {
    const store = await Store.findById(req.params.id);

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found",
      });
    }

    const {
      name,
      nameAr,
      slug,
      description,
      descriptionAr,
      contactEmail,
      contactPhone,
      address,
      socialLinks,
      shippingPrice,
      policies,
      logo,
      banner,
      isActive,
      isFeatured,
      status,
    } = req.body;

    if (name !== undefined) store.name = name;
    if (nameAr !== undefined) store.nameAr = nameAr;
    if (description !== undefined) store.description = description;
    if (descriptionAr !== undefined) store.descriptionAr = descriptionAr;
    if (contactEmail !== undefined) store.contactEmail = contactEmail;
    if (contactPhone !== undefined) store.contactPhone = contactPhone;
    if (address !== undefined) store.address = { ...store.address, ...address };
    if (socialLinks !== undefined)
      store.socialLinks = { ...store.socialLinks, ...socialLinks };
    if (shippingPrice !== undefined) store.shippingPrice = shippingPrice;
    if (policies !== undefined)
      store.policies = { ...store.policies, ...policies };
    if (logo !== undefined) store.logo = logo;
    if (banner !== undefined) store.banner = banner;
    if (isActive !== undefined) store.isActive = isActive;
    if (isFeatured !== undefined) store.isFeatured = isFeatured;
    if (status !== undefined) store.status = status;

    if (slug !== undefined || name !== undefined) {
      const nextSlug = slug ? slugify(slug) : slugify(name || store.name);

      const slugExists = await Store.findOne({
        slug: nextSlug,
        _id: { $ne: store._id },
      });

      if (slugExists) {
        return res.status(400).json({
          success: false,
          message: "Store slug already exists",
        });
      }

      store.slug = nextSlug;
    }

    const updatedStore = await store.save();

    res.status(200).json({
      success: true,
      message: "Store updated successfully",
      store: updatedStore,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update store",
      error: error.message,
    });
  }
};

export const getAllStores = async (req, res) => {
  try {
    const query = {};

    if (req.query.status) query.status = req.query.status;
    if (req.query.isActive) query.isActive = req.query.isActive === "true";
    if (req.query.featured) query.isFeatured = req.query.featured === "true";

    if (req.query.search) {
      query.$or = [
        { name: { $regex: req.query.search, $options: "i" } },
        { description: { $regex: req.query.search, $options: "i" } },
      ];
    }

    const stores = await Store.find(query)
      .populate("owner", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: stores.length,
      stores,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch stores",
      error: error.message,
    });
  }
};

export const updateStoreStatus = async (req, res) => {
  try {
    const { status, isActive, isFeatured } = req.body;

    const store = await Store.findById(req.params.id);

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found",
      });
    }

    const wasApproved = store.status !== "approved";
    if (status !== undefined) store.status = status;
    if (isActive !== undefined) store.isActive = isActive;
    if (isFeatured !== undefined) store.isFeatured = isFeatured;

    await store.save();

    if (status === "approved" && wasApproved) {
      const populated = await store.populate("owner", "name email");
      sendStoreApprovalNotification(populated, populated.owner).catch((err) =>
        console.error("Failed to send store approval email:", err.message)
      );
    }

    res.status(200).json({
      success: true,
      message: "Store status updated successfully",
      store,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update store status",
      error: error.message,
    });
  }
};

export const deleteStore = async (req, res) => {
  try {
    const store = await Store.findById(req.params.id);

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found",
      });
    }

    await User.findByIdAndUpdate(store.owner, { store: null });
    await store.deleteOne();

    res.status(200).json({
      success: true,
      message: "Store deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete store",
      error: error.message,
    });
  }
};