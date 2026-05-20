import { Router } from "express";
import { ROLE_GROUPS } from "../constants/roles";
import {
  mapIdentity,
  mapInvestorSchema,
} from "../controllers/investor.controller";
import { authenticate } from "../middleware/auth.middleware";
import { verifyRole } from "../middleware/role.middleware";
import { asyncHandler } from "../utils/asyncHandler";
import { validate } from "../validations/validate";

const router = Router();

router.post(
  "/map",
  authenticate,
  verifyRole(...ROLE_GROUPS.ADMINS),
  validate(mapInvestorSchema),
  asyncHandler(mapIdentity),
);

export default router;
