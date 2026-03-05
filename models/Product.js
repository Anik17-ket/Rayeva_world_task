import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    product_name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    category: {
      type: String,
      index: true,
    },
    subcategory: {
      type: String,
      index: true,
    },
    seo_tags: [
      {
        type: String,
        index: true,
      },
    ],
    sustainability_filters: [
      {
        type: String,
        index: true,
      },
    ],
  },
  {
    timestamps: true,
  }
);

export const Product = mongoose.model("Product", productSchema);

