import { Router } from "express";
import { ROLE_GROUPS } from "../constants/roles";
import { listAudit } from "../controllers/audit.controller";
import { authenticate } from "../middleware/auth.middleware";
import { verifyRole } from "../middleware/role.middleware";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

router.get(
  "/",
  authenticate,
  verifyRole(...ROLE_GROUPS.ADMIN_OR_AUDIT),
  asyncHandler(listAudit),
);

export default router;
