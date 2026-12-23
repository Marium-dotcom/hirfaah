import mongoose from "mongoose";

const productImageSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: true,
      trim: true,
    },
    public_id: {
      type: String,
      default: "",
      trim: true,
    },
  },
  { _id: false }
);

const productOptionValueSchema = new mongoose.Schema(
  {
    value: { type: String, required: true, trim: true, maxlength: 60 },
    valueAr: { type: String, trim: true, maxlength: 60, default: "" },
  },
  { _id: false }
);

// A generic attribute group -- Size, Color, Material, whatever a seller's
// craft needs. Purely descriptive: picking a value on the product page
// doesn't affect price or stock, since nothing here is tracked per-variant.
const productOptionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 40 },
    nameAr: { type: String, trim: true, maxlength: 40, default: "" },
    values: {
      type: [productOptionValueSchema],
      validate: {
        validator: (arr) => arr && arr.length > 0,
        message: "An option must have at least one value",
      },
    },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    store: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Store",
      required: true,
      index: true,
    },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      minlength: 2,
      maxlength: 120,
    },

    nameAr: {
      type: String,
      trim: true,
      maxlength: 120,
      default: "",
    },

    shortDescriptionAr: {
      type: String,
      trim: true,
      maxlength: 300,
      default: "",
    },

    descriptionAr: {
      type: String,
      trim: true,
      maxlength: 5000,
      default: "",
    },

    slug: {
      type: String,
      required: [true, "Product slug is required"],
      trim: true,
      lowercase: true,
      unique: true,
      index: true,
    },

    shortDescription: {
      type: String,
      trim: true,
      maxlength: 300,
      default: "",
    },

    description: {
      type: String,
      required: [true, "Product description is required"],
      trim: true,
      maxlength: 5000,
    },

    images: {
      type: [productImageSchema],
      validate: {
        validator: function (arr) {
          return arr && arr.length > 0;
        },
        message: "At least one product image is required",
      },
    },

    price: {
      type: Number,
      required: [true, "Product price is required"],
      min: [0, "Price cannot be negative"],
    },

    compareAtPrice: {
      type: Number,
      min: [0, "Compare price cannot be negative"],
      default: 0,
    },

    stock: {
      type: Number,
      required: [true, "Product stock is required"],
      min: [0, "Stock cannot be negative"],
      default: 0,
    },

    sku: {
      type: String,
      trim: true,
      default: "",
      index: true,
    },

    brand: {
      type: String,
      trim: true,
      default: "",
    },

    tags: [
      {
        type: String,
        trim: true,
        lowercase: true,
      },
    ],

    options: {
      type: [productOptionSchema],
      default: [],
    },

    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },

    isAccepted: {
      type: Boolean,
      default: false,
    },

    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },

    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },

    totalReviews: {
      type: Number,
      default: 0,
      min: 0,
    },

    salesCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

// Support fast regex search on name/nameAr/tags (index-key scans instead of full document scans)
productSchema.index({ name: 1 });
productSchema.index({ nameAr: 1 });
productSchema.index({ tags: 1 });

const Product = mongoose.model("Product", productSchema);

export default Product;