import { z } from "zod";

export const generateProposalSchema = z.object({
  budget: z
    .coerce.number()
    .positive("`budget` is required and must be a positive number"),
  purpose: z
    .string()
    .min(1, "`purpose` is required and must be a non-empty string"),
  quantity: z
    .coerce.number()
    .int("`quantity` must be an integer")
    .positive("`quantity` is required and must be a positive number"),
});

