export const PROMPT_MODULES = {
  CATEGORY_TAG_GENERATOR: "CATEGORY_TAG_GENERATOR",
  B2B_PROPOSAL_GENERATOR: "B2B_PROPOSAL_GENERATOR",
};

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

export const generateCategoryPrompt = (product_name, description) => {
  return `
You are an AI assistant for a sustainable commerce platform.
Your task is to analyze the product details and return a single JSON object with this exact shape:

{
  "category": "",
  "subcategory": "",
  "seo_tags": [],
  "sustainability_filters": []
}

Requirements:
- "category" MUST be exactly one of the following values:
  ${CATEGORY_OPTIONS.join(", ")}
- "subcategory" MUST be a short, human-readable subcategory string relevant to the product.
- "seo_tags" MUST be an array of 5–10 concise, lowercase SEO tags (strings only, no duplicates).
- "sustainability_filters" MUST be an array containing zero or more of these exact values:
  ${SUSTAINABILITY_FILTERS.join(", ")}
- Do NOT include any additional fields.
- Do NOT include any explanation, comments, or markdown.
- Do NOT include any text before or after the JSON.
- Respond with STRICT JSON: a single JSON object only (no surrounding text).

Product details:
- Name: ${product_name}
- Description: ${description}
`.trim();
};

export const getCategoryTagPromptTemplate = ({ productName, description }) =>
  generateCategoryPrompt(productName, description);

export const generateProposalPrompt = (budget, purpose, quantity) => {
  return `
You are an AI assistant for a sustainable B2B commerce platform.
Your task is to generate a realistic proposal for sustainable products.

You MUST respond with a single JSON object with EXACTLY this shape:

{
  "product_mix": [
    {
      "product_name": "",
      "description": "",
      "estimated_unit_cost": 0,
      "quantity": 0,
      "total_cost": 0
    }
  ],
  "budget_allocation": {},
  "estimated_cost": 0,
  "sustainability_impact_summary": ""
}

Strict rules:
- All products MUST be sustainable and aligned with eco-friendly practices.
- Prefer reusable, recyclable, compostable, or biodegradable products.
- The total "estimated_cost" MUST NOT exceed the provided budget of ${budget}.
- The sum of "total_cost" across all items MUST be less than or equal to the budget.
- "estimated_unit_cost" and "total_cost" MUST be realistic, positive numbers.
- "quantity" MUST be positive integers.
- "budget_allocation" MUST be a JSON object describing how the budget is split (e.g. by product or category).
- "sustainability_impact_summary" MUST be a concise human-readable string summarizing the sustainability impact of the proposal.
- Do NOT include any additional top-level fields.
- Do NOT include comments, explanation, or markdown.
- Do NOT include any text before or after the JSON.
- Respond with STRICT JSON only: a single JSON object (no surrounding text).

Proposal context:
- Purpose: ${purpose}
- Target quantity (approximate number of units/items): ${quantity}
- Budget limit: ${budget}
`.trim();
};

