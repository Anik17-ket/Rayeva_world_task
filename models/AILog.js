import mongoose from "mongoose";

const aiLogSchema = new mongoose.Schema(
  {
    module: {
      type: String,
      enum: ["category-tag-generator", "b2b-proposal-generator"],
      required: true,
      index: true,
    },
    prompt: {
      type: String,
      required: true,
    },
    response: {
      type: String,
    },
    metadata: {
      type: Map,
      of: mongoose.Schema.Types.Mixed,
    },
    status: {
      type: String,
      enum: ["success", "error"],
      index: true,
    },
    errorMessage: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

export const AILog = mongoose.model("AILog", aiLogSchema);

