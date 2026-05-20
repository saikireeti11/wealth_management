import { Router } from "express";
import { ROLE_GROUPS } from "../constants/roles";
import {
  getPortfolio,
  investorIdParamSchema,
} from "../controllers/portfolio.controller";
import { authenticate } from "../middleware/auth.middleware";
import { readOwnInvestor, verifyRole } from "../middleware/role.middleware";
import { asyncHandler } from "../utils/asyncHandler";
import { validate } from "../validations/validate";

const router = Router();

router.get(
  "/:investorId",
  authenticate,
  verifyRole(...ROLE_GROUPS.INVESTOR_READ),
  readOwnInvestor("investorId"),
  validate(investorIdParamSchema),
  asyncHandler(getPortfolio),
);

export default router;
