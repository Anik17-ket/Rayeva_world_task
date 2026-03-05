import { generateProposal } from "../services/aiService.js";
import { Proposal } from "../models/Proposal.js";

export const generateB2BProposal = async (req, res, next) => {
  try {
    const { budget, purpose, quantity } = req.body;

    const aiResult = await generateProposal(budget, purpose, quantity);

    const proposal = await Proposal.create({
      purpose,
      budget,
      quantity,
      product_mix: aiResult.product_mix,
      budget_allocation: aiResult.budget_allocation,
      estimated_cost: aiResult.estimated_cost,
      sustainability_impact_summary: aiResult.sustainability_impact_summary,
    });

    res.status(201).json({
      proposal: {
        id: proposal._id,
        purpose: proposal.purpose,
        budget: proposal.budget,
        quantity: proposal.quantity,
        product_mix: proposal.product_mix,
        budget_allocation: proposal.budget_allocation,
        estimated_cost: proposal.estimated_cost,
        sustainability_impact_summary:
          proposal.sustainability_impact_summary,
        createdAt: proposal.createdAt,
      },
      ai_result: aiResult,
    });
  } catch (error) {
    next(error);
  }
};

