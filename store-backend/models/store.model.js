import mongoose from "mongoose";

const storeSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },

    name: {
      type: String,
      required: [true, "Store name is required"],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    nameAr: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    descriptionAr: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },

    slug: {
      type: String,
      required: [true, "Store slug is required"],
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },

    logo: {
      url: {
        type: String,
        default: "",
      },
      public_id: {
        type: String,
        default: "",
      },
    },

    banner: {
      url: {
        type: String,
        default: "",
      },
      public_id: {
        type: String,
        default: "",
      },
    },

    contactEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
    },

    contactPhone: {
      type: String,
      trim: true,
      default: "",
    },

    address: {
      country: {
        type: String,
        trim: true,
        default: "Egypt",
      },
      city: {
        type: String,
        trim: true,
        default: "",
      },
      area: {
        type: String,
        trim: true,
        default: "",
      },
      street: {
        type: String,
        trim: true,
        default: "",
      },
      building: {
        type: String,
        trim: true,
        default: "",
      },
      postalCode: {
        type: String,
        trim: true,
        default: "",
      },
    },

    socialLinks: {
      facebook: { type: String, default: "" },
      instagram: { type: String, default: "" },
      twitter: { type: String, default: "" },
      website: { type: String, default: "" },
    },

    shippingPrice: {
      type: Number,
      default: 0,
      min: 0,
    },

    policies: {
      returnPolicy: {
        type: String,
        default: "",
      },
      returnPolicyAr: {
        type: String,
        default: "",
      },
      shippingPolicy: {
        type: String,
        default: "",
      },
      shippingPolicyAr: {
        type: String,
        default: "",
      },
      warrantyPolicy: {
        type: String,
        default: "",
      },
      warrantyPolicyAr: {
        type: String,
        default: "",
      },
    },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "suspended"],
      default: "pending",
      index: true,
    },

    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },

    isFeatured: {
      type: Boolean,
      default: false,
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
  },
  {
    timestamps: true,
  }
);

storeSchema.index({ name: "text", description: "text" });

const Store = mongoose.model("Store", storeSchema);

export default Store;