import { generateCategory } from "../services/aiService.js";
import { Product } from "../models/Product.js";

export const generateCategoryAndTags = async (req, res, next) => {
  try {
    const { product_name, description } = req.body;

    const aiResult = await generateCategory(product_name, description);

    const product = await Product.create({
      product_name,
      description,
      category: aiResult.category,
      subcategory: aiResult.subcategory,
      seo_tags: aiResult.seo_tags,
      sustainability_filters: aiResult.sustainability_filters,
    });

    res.status(201).json({
      product: {
        id: product._id,
        product_name: product.product_name,
        description: product.description,
        category: product.category,
        subcategory: product.subcategory,
        seo_tags: product.seo_tags,
        sustainability_filters: product.sustainability_filters,
        createdAt: product.createdAt,
      },
      ai_result: aiResult,
    });
  } catch (error) {
    next(error);
  }
};

