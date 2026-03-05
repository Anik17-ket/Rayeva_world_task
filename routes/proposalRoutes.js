import { Router } from "express";
import { generateB2BProposal } from "../controllers/proposalController.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { generateProposalSchema } from "../validators/proposalValidator.js";

const router = Router();

router.post(
  "/generate-proposal",
  validateRequest(generateProposalSchema, "body"),
  generateB2BProposal
);

export default router;

