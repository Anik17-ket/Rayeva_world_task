import { Router } from "express";
import { generateCategoryAndTags } from "../controllers/categoryController.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { generateCategorySchema } from "../validators/categoryValidator.js";

const router = Router();

router.post(
  "/generate-category",
  validateRequest(generateCategorySchema, "body"),
  generateCategoryAndTags
);

export default router;

