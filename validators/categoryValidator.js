import { z } from "zod";

export const generateCategorySchema = z.object({
  product_name: z
    .string()
    .min(1, "`product_name` is required and must be a non-empty string"),
  description: z
    .string()
    .min(1, "`description` is required and must be a non-empty string"),
});

