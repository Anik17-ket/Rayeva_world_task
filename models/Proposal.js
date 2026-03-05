import mongoose from "mongoose";

const productMixItemSchema = new mongoose.Schema(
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
    estimated_unit_cost: {
      type: Number,
      min: 0,
    },
    quantity: {
      type: Number,
      min: 0,
    },
    total_cost: {
      type: Number,
      min: 0,
    },
  },
  { _id: false }
);

const proposalSchema = new mongoose.Schema(
  {
    purpose: {
      type: String,
      required: true,
      trim: true,
    },
    budget: {
      type: Number,
      required: true,
      min: 0,
    },
    quantity: {
      type: Number,
      required: true,
      min: 0,
    },
    product_mix: [productMixItemSchema],
    budget_allocation: {
      type: mongoose.Schema.Types.Mixed,
    },
    estimated_cost: {
      type: Number,
      min: 0,
    },
    sustainability_impact_summary: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

export const Proposal = mongoose.model("Proposal", proposalSchema);

