import { Router } from "express";
import { ROLE_GROUPS, ROLES } from "../constants/roles";
import {
  getInactiveInvestors,
  getSipFailures,
} from "../controllers/insights.controller";
import { authenticate } from "../middleware/auth.middleware";
import { verifyRole } from "../middleware/role.middleware";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

router.get(
  "/sip-failures",
  authenticate,
  verifyRole(...ROLE_GROUPS.OPERATIONS),
  asyncHandler(getSipFailures),
);
router.get(
  "/inactive-investors",
  authenticate,
  verifyRole(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.RELATIONSHIP_MANAGER, ROLES.OPERATIONS, ROLES.AUDITOR, ROLES.COMPLIANCE),
  asyncHandler(getInactiveInvestors),
);

export default router;
