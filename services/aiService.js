import "dotenv/config";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { AILog } from "../models/AILog.js";
import {
  generateCategoryPrompt,
  generateProposalPrompt,
} from "../utils/promptTemplates.js";

function getGeminiClient() {
  const apiKey = process.env.GOOGLE_AI_API_KEY;
  if (!apiKey || apiKey.trim() === "") {
    const error = new Error("GOOGLE_AI_API_KEY is not set or empty in .env");
    error.statusCode = 500;
    throw error;
  }
  const genAI = new GoogleGenerativeAI(apiKey);
  return genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
}

const CATEGORY_OPTIONS = [
  "Personal Care",
  "Kitchen",
  "Office",
  "Home",
  "Lifestyle",
  "Food & Beverage",
  "Packaging",
  "Accessories",
];

const SUSTAINABILITY_FILTERS = [
  "plastic-free",
  "compostable",
  "biodegradable",
  "recyclable",
  "recycled-material",
  "vegan",
  "reusable",
  "zero-waste",
  "organic",
  "eco-friendly",
];

const normalizeCategoryTagResult = (raw) => {
  let category =
    typeof raw.category === "string" ? raw.category.trim() : "Lifestyle";

  if (!CATEGORY_OPTIONS.includes(category)) {
    const lower = category.toLowerCase();
    const match = CATEGORY_OPTIONS.find(
      (c) => c.toLowerCase() === lower
    );
    category = match || "Lifestyle";
  }

  const subcategory =
    typeof raw.subcategory === "string" ? raw.subcategory.trim() : "";

  let seoTags = Array.isArray(raw.seo_tags) ? raw.seo_tags : [];
  seoTags = seoTags
    .map((t) => String(t).trim().toLowerCase())
    .filter(Boolean);

  if (seoTags.length > 10) {
    seoTags = seoTags.slice(0, 10);
  }

  let sustainabilityFilters = Array.isArray(raw.sustainability_filters)
    ? raw.sustainability_filters
    : [];
  sustainabilityFilters = sustainabilityFilters
    .map((f) => String(f).trim().toLowerCase())
    .filter(
      (f, index, arr) =>
        f &&
        arr.indexOf(f) === index &&
        SUSTAINABILITY_FILTERS.includes(f)
    );

  return {
    category,
    subcategory,
    seo_tags: seoTags,
    sustainability_filters: sustainabilityFilters,
  };
};

export const generateCategoryAndTagsAI = async (productData) => {
  const { product_name: productName, description } = productData || {};

  if (!process.env.GOOGLE_AI_API_KEY) {
    const error = new Error("GOOGLE_AI_API_KEY is not set");
    error.statusCode = 500;
    throw error;
  }

  const prompt = generateCategoryPrompt(productName, description);

  const logBase = {
    module: "category-tag-generator",
    prompt,
  };

  try {
    const start = Date.now();
    const model = getGeminiClient();

    const result = await model.generateContent({
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `You are an AI assistant for an eco-friendly commerce platform. Always respond with a single JSON object only.\n\n${prompt}`,
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0,
        responseMimeType: "application/json",
      },
    });

    const response = await result.response;
    const content = response.text();

    await AILog.create({
      ...logBase,
      response: content,
      status: "success",
      metadata: {
        model: "gemini-2.5-flash",
        latencyMs: Date.now() - start,
      },
    });

    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch (parseError) {
      const error = new Error("AI response was not valid JSON");
      error.statusCode = 502;
      throw error;
    }

    return normalizeCategoryTagResult(parsed);
  } catch (error) {
    try {
      await AILog.create({
        ...logBase,
        status: "error",
        errorMessage: error.message,
      });
    } catch {
      // Logging failure should not hide the original error
    }

    if (!error.statusCode) {
      error.statusCode = 502;
    }
    throw error;
  }
};

export const generateB2BProposalAI = async (proposalInput) => {
  const { budget, purpose, quantity } = proposalInput || {};

  if (!process.env.GOOGLE_AI_API_KEY) {
    const error = new Error("GOOGLE_AI_API_KEY is not set");
    error.statusCode = 500;
    throw error;
  }

  const prompt = generateProposalPrompt(budget, purpose, quantity);

  const logBase = {
    module: "b2b-proposal-generator",
    prompt,
  };

  try {
    const start = Date.now();
    const model = getGeminiClient();

    const result = await model.generateContent({
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `You are an AI assistant for an eco-friendly B2B commerce platform. Always respond with a single JSON object only.\n\n${prompt}`,
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0,
        responseMimeType: "application/json",
      },
    });

    const response = await result.response;
    const content = response.text();

    await AILog.create({
      ...logBase,
      response: content,
      status: "success",
      metadata: {
        model: "gemini-2.5-flash",
        latencyMs: Date.now() - start,
      },
    });

    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch (parseError) {
      const error = new Error("AI response was not valid JSON");
      error.statusCode = 502;
      throw error;
    }

    // Basic normalization and safety checks
    const productMix = Array.isArray(parsed.product_mix)
      ? parsed.product_mix
      : [];

    const normalizedProductMix = productMix
      .map((item) => {
        if (!item) return null;
        const product_name = String(item.product_name || "").trim();
        const description = String(item.description || "").trim();
        const qtyRaw = item.quantity ?? 0;
        const unitCostRaw = item.estimated_unit_cost ?? 0;

        const quantity =
          Number.isFinite(Number(qtyRaw)) && Number(qtyRaw) > 0
            ? Math.round(Number(qtyRaw))
            : 0;
        const estimated_unit_cost =
          Number.isFinite(Number(unitCostRaw)) && Number(unitCostRaw) > 0
            ? Number(unitCostRaw)
            : 0;

        let total_cost =
          Number.isFinite(Number(item.total_cost)) && Number(item.total_cost) >= 0
            ? Number(item.total_cost)
            : estimated_unit_cost * quantity;

        if (!product_name || quantity <= 0 || estimated_unit_cost <= 0) {
          return null;
        }

        return {
          product_name,
          description,
          estimated_unit_cost,
          quantity,
          total_cost,
        };
      })
      .filter(Boolean);

    let estimated_cost =
      Number.isFinite(Number(parsed.estimated_cost)) &&
      Number(parsed.estimated_cost) >= 0
        ? Number(parsed.estimated_cost)
        : normalizedProductMix.reduce(
            (sum, item) => sum + item.total_cost,
            0
          );

    // Enforce budget constraint as a final guardrail
    const numericBudget =
      Number.isFinite(Number(budget)) && Number(budget) > 0
        ? Number(budget)
        : null;

    if (numericBudget && estimated_cost > numericBudget && estimated_cost > 0) {
      const factor = numericBudget / estimated_cost;
      let newTotal = 0;

      for (const item of normalizedProductMix) {
        item.estimated_unit_cost = item.estimated_unit_cost * factor;
        item.total_cost = item.estimated_unit_cost * item.quantity;
        newTotal += item.total_cost;
      }

      estimated_cost = newTotal;
    }

    const budget_allocation =
      parsed.budget_allocation && typeof parsed.budget_allocation === "object"
        ? parsed.budget_allocation
        : {};

    const sustainability_impact_summary =
      typeof parsed.sustainability_impact_summary === "string"
        ? parsed.sustainability_impact_summary.trim()
        : "";

    return {
      product_mix: normalizedProductMix,
      budget_allocation,
      estimated_cost,
      sustainability_impact_summary,
    };
  } catch (error) {
    try {
      await AILog.create({
        ...logBase,
        status: "error",
        errorMessage: error.message,
      });
    } catch {
      // Logging failure should not hide the original error
    }

    if (!error.statusCode) {
      error.statusCode = 502;
    }
    throw error;
  }
};

export const generateCategory = async (product_name, description) => {
  const result = await generateCategoryAndTagsAI({ product_name, description });
  return result;
};

export const generateProposal = async (budget, purpose, quantity) => {
  const result = await generateB2BProposalAI({ budget, purpose, quantity });
  return result;
};

