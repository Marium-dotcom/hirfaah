import Product from "../models/product.model.js";
import Store from "../models/store.model.js";
import Category from "../models/category.model.js";
import {
  sendNewProductNotification,
  sendProductUpdateNotification,
  sendProductApprovalNotification,
} from "../utils/mailer.js";

const slugify = (value) =>
  String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Drops incomplete option groups (no name, or no non-empty values) instead
// of rejecting the whole request -- a seller mid-edit of an option group
// gets it silently cleaned up rather than a hard validation error.
const sanitizeOptions = (options) => {
  if (!Array.isArray(options)) return undefined;

  return options
    .map((opt) => ({
      name: String(opt?.name || "").trim(),
      nameAr: String(opt?.nameAr || "").trim(),
      values: Array.isArray(opt?.values)
        ? opt.values
            .map((v) => ({
              value: String(v?.value || "").trim(),
              valueAr: String(v?.valueAr || "").trim(),
            }))
            .filter((v) => v.value)
        : [],
    }))
    .filter((opt) => opt.name && opt.values.length > 0);
};

const getUniqueProductSlug = async (baseSlug, excludeProductId) => {
  const slugPattern = new RegExp(`^${escapeRegex(baseSlug)}(?:-\\d+)?$`);
  const query = { slug: slugPattern };

  if (excludeProductId) {
    query._id = { $ne: excludeProductId };
  }

  const existingProducts = await Product.find(query).select("slug").lean();
  const usedSlugs = new Set(existingProducts.map((product) => product.slug));

  if (!usedSlugs.has(baseSlug)) {
    return baseSlug;
  }

  let suffix = 2;
  let nextSlug = `${baseSlug}-${suffix}`;

  while (usedSlugs.has(nextSlug)) {
    suffix += 1;
    nextSlug = `${baseSlug}-${suffix}`;
  }

  return nextSlug;
};

export const createProduct = async (req, res) => {
  try {
    const sellerId = req.user._id;

    const store = await Store.findOne({ owner: sellerId });
    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found. Create your store first.",
      });
    }

    const {
      name,
      nameAr,
      slug,
      shortDescription,
      shortDescriptionAr,
      description,
      descriptionAr,
      images,
      price,
      compareAtPrice,
      stock,
      sku,
      brand,
      tags,
      options,
      category,
      isActive,
    } = req.body;

    const baseSlug = slugify(slug || name);

    if (
      !name ||
      !baseSlug ||
      !description ||
      !category ||
      price === undefined ||
      stock === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, description, category, price and stock are required",
      });
    }

    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    const finalSlug = await getUniqueProductSlug(baseSlug);

    const product = await Product.create({
      seller: sellerId,
      store: store._id,
      category,
      name,
      nameAr,
      slug: finalSlug,
      shortDescription,
      shortDescriptionAr,
      description,
      descriptionAr,
      images,
      price,
      compareAtPrice,
      stock,
      sku,
      brand,
      tags,
      options: sanitizeOptions(options) || [],
      isActive,
    });

    const populatedProduct = await Product.findById(product._id)
      .populate("seller", "name email")
      .populate("store", "name slug")
      .populate("category", "name slug");

    sendNewProductNotification(product, req.user, store).catch((err) =>
      console.error("Failed to send new product notification:", err.message)
    );

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      product: populatedProduct,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create product",
      error: error.message,
    });
  }
};

export const getAllProducts = async (req, res) => {
  try {
    const query = { isActive: true, isAccepted: true };

    if (req.query.categories) {
      query.category = { $in: req.query.categories.split(",").filter(Boolean) };
    } else if (req.query.category) {
      query.category = req.query.category;
    }
    if (req.query.store) query.store = req.query.store;
    if (req.query.featured) query.isFeatured = req.query.featured === "true";

    if (req.query.search) {
      const searchRegex = new RegExp(escapeRegex(req.query.search.trim()), "i");
      query.$or = [
        { name: searchRegex },
        { nameAr: searchRegex },
        { tags: searchRegex },
      ];
    }

    if (req.query.minPrice || req.query.maxPrice) {
      query.price = {};
      if (req.query.minPrice) query.price.$gte = Number(req.query.minPrice);
      if (req.query.maxPrice) query.price.$lte = Number(req.query.maxPrice);
    }

    const limit = Math.min(Number(req.query.limit) || 0, 100);
    const page = Math.max(Number(req.query.page) || 1, 1);

    const total = await Product.countDocuments(query);

    const products = await Product.find(query)
      .populate("store", "name slug shippingPrice")
      .populate("category", "name slug")
      .sort({ createdAt: -1 })
      .skip(limit > 0 ? (page - 1) * limit : 0)
      .limit(limit);

    res.status(200).json({
      success: true,
      count: products.length,
      total,
      page,
      pages: limit > 0 ? Math.max(Math.ceil(total / limit), 1) : 1,
      products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch products",
      error: error.message,
    });
  }
};

export const getMyProducts = async (req, res) => {
  try {
    const store = await Store.findOne({ owner: req.user._id });

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found",
      });
    }

    const products = await Product.find({ store: store._id })
      .select("name nameAr slug price stock isAccepted isActive")
      .populate("category", "name nameAr slug")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch your products",
      error: error.message,
    });
  }
};

export const getMyProductById = async (req, res) => {
  try {
    const store = await Store.findOne({ owner: req.user._id });

    if (!store) {
      return res.status(404).json({ success: false, message: "Store not found" });
    }

    const product = await Product.findOne({ _id: req.params.id, store: store._id })
      .populate("category", "name slug _id");

    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found or not authorized" });
    }

    res.status(200).json({ success: true, product });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch product", error: error.message });
  }
};

export const getProductsByStore = async (req, res) => {
  try {
    const store = await Store.findById(req.params.storeId);

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found",
      });
    }

    const products = await Product.find({ store: store._id })
      .populate("category", "name slug")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch store products",
      error: error.message,
    });
  }
};

export const getProductBySlug = async (req, res) => {
  try {
    const product = await Product.findOne({
      slug: req.params.slug,
      isActive: true,
      isAccepted: true,
    })
      .populate("store", "name nameAr slug shippingPrice")
      .populate("category", "name nameAr slug")
      .populate("seller", "name");

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch product",
      error: error.message,
    });
  }
};

export const updateMyProduct = async (req, res) => {
  try {
    const store = await Store.findOne({ owner: req.user._id });

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found",
      });
    }

    const product = await Product.findOne({
      _id: req.params.id,
      store: store._id,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found or not authorized",
      });
    }

    const {
      name,
      nameAr,
      slug,
      shortDescription,
      shortDescriptionAr,
      description,
      descriptionAr,
      images,
      price,
      compareAtPrice,
      stock,
      sku,
      brand,
      tags,
      options,
      category,
    } = req.body;

    if (category !== undefined) {
      const categoryExists = await Category.findById(category);
      if (!categoryExists) {
        return res.status(404).json({
          success: false,
          message: "Category not found",
        });
      }
      product.category = category;
    }

    if (name !== undefined) product.name = name;
    if (nameAr !== undefined) product.nameAr = nameAr;
    if (shortDescription !== undefined) product.shortDescription = shortDescription;
    if (shortDescriptionAr !== undefined) product.shortDescriptionAr = shortDescriptionAr;
    if (description !== undefined) product.description = description;
    if (descriptionAr !== undefined) product.descriptionAr = descriptionAr;
    if (images !== undefined) product.images = images;
    if (price !== undefined) product.price = price;
    if (compareAtPrice !== undefined) product.compareAtPrice = compareAtPrice;
    if (stock !== undefined) product.stock = stock;
    if (sku !== undefined) product.sku = sku;
    if (brand !== undefined) product.brand = brand;
    if (tags !== undefined) product.tags = tags;
    if (options !== undefined) product.options = sanitizeOptions(options) || [];
    // Any edit by the seller resets acceptance so admin can re-review
    product.isAccepted = false;

    if (slug !== undefined) {
      const nextSlug = slugify(slug || product.name);

      if (!nextSlug) {
        return res.status(400).json({
          success: false,
          message: "Product slug is required",
        });
      }

      product.slug = await getUniqueProductSlug(nextSlug, product._id);
    }

    const updatedProduct = await product.save();

    sendProductUpdateNotification(updatedProduct, req.user, store).catch((err) =>
      console.error("Failed to send product update notification:", err.message)
    );

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product: updatedProduct,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update product",
      error: error.message,
    });
  }
};

export const updateProductStatus = async (req, res) => {
  try {
    const { isAccepted, isActive, isFeatured } = req.body;

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const wasAccepted = !product.isAccepted;
    if (isAccepted !== undefined) product.isAccepted = isAccepted;
    if (isActive !== undefined) product.isActive = isActive;
    if (isFeatured !== undefined) product.isFeatured = isFeatured;

    await product.save();

    if (isAccepted === true && wasAccepted) {
      const populated = await product.populate("seller", "name email");
      sendProductApprovalNotification(populated, populated.seller).catch((err) =>
        console.error("Failed to send product approval email:", err.message)
      );
    }

    res.status(200).json({
      success: true,
      message: "Product status updated successfully",
      product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update product status",
      error: error.message,
    });
  }
};

export const adminUpdateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    const {
      name, nameAr, slug, shortDescription, shortDescriptionAr, description, descriptionAr,
      images, price, compareAtPrice, stock, sku, brand, tags, options,
      category, isActive, isAccepted, isFeatured,
    } = req.body;

    if (category !== undefined) {
      const categoryExists = await Category.findById(category);
      if (!categoryExists) {
        return res.status(404).json({ success: false, message: "Category not found" });
      }
      product.category = category;
    }

    if (name !== undefined) product.name = name;
    if (nameAr !== undefined) product.nameAr = nameAr;
    if (shortDescription !== undefined) product.shortDescription = shortDescription;
    if (shortDescriptionAr !== undefined) product.shortDescriptionAr = shortDescriptionAr;
    if (description !== undefined) product.description = description;
    if (descriptionAr !== undefined) product.descriptionAr = descriptionAr;
    if (images !== undefined) product.images = images;
    if (price !== undefined) product.price = price;
    if (compareAtPrice !== undefined) product.compareAtPrice = compareAtPrice;
    if (stock !== undefined) product.stock = stock;
    if (sku !== undefined) product.sku = sku;
    if (brand !== undefined) product.brand = brand;
    if (tags !== undefined) product.tags = tags;
    if (options !== undefined) product.options = sanitizeOptions(options) || [];
    if (isActive !== undefined) product.isActive = isActive;
    if (isAccepted !== undefined) product.isAccepted = isAccepted;
    if (isFeatured !== undefined) product.isFeatured = isFeatured;

    if (slug !== undefined) {
      const nextSlug = slugify(slug || product.name);
      if (!nextSlug) {
        return res.status(400).json({ success: false, message: "Product slug is required" });
      }
      product.slug = await getUniqueProductSlug(nextSlug, product._id);
    }

    const updatedProduct = await product.save();

    res.status(200).json({ success: true, message: "Product updated", product: updatedProduct });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to update product", error: error.message });
  }
};

export const deleteMyProduct = async (req, res) => {
  try {
    const store = await Store.findOne({ owner: req.user._id });

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found",
      });
    }

    const product = await Product.findOne({
      _id: req.params.id,
      store: store._id,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found or not authorized",
      });
    }

    await product.deleteOne();

    res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete product",
      error: error.message,
    });
  }
};
