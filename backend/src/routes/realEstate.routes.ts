import { Router } from "express";
import { ROLE_GROUPS, ROLES } from "../constants/roles";
import {
  createPropertySchema,
  createRealEstate,
  createRental,
  createRentalSchema,
  createValuation,
  createValuationSchema,
  getRealEstate,
  getRentals,
  getValuations,
  idParamSchema,
  listRealEstate,
  removeRealEstate,
  updatePropertySchema,
  updateRealEstate,
} from "../controllers/realEstate.controller";
import { authenticate } from "../middleware/auth.middleware";
import { verifyRole } from "../middleware/role.middleware";
import { asyncHandler } from "../utils/asyncHandler";
import { validate } from "../validations/validate";

const router = Router();

router.use(authenticate);

router.get(
  "/properties",
  verifyRole(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.RELATIONSHIP_MANAGER, ROLES.AUDITOR, ROLES.COMPLIANCE),
  asyncHandler(listRealEstate),
);
router.post(
  "/properties",
  verifyRole(...ROLE_GROUPS.PROPERTY_WRITE),
  validate(createPropertySchema),
  asyncHandler(createRealEstate),
);
router.get(
  "/properties/:id",
  verifyRole(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.RELATIONSHIP_MANAGER, ROLES.AUDITOR, ROLES.COMPLIANCE),
  validate(idParamSchema),
  asyncHandler(getRealEstate),
);
router.patch(
  "/properties/:id",
  verifyRole(...ROLE_GROUPS.PROPERTY_WRITE),
  validate(updatePropertySchema),
  asyncHandler(updateRealEstate),
);
router.delete(
  "/properties/:id",
  verifyRole(...ROLE_GROUPS.PROPERTY_WRITE),
  validate(idParamSchema),
  asyncHandler(removeRealEstate),
);
router.get(
  "/properties/:id/valuations",
  verifyRole(...ROLE_GROUPS.PROPERTY_READ),
  validate(idParamSchema),
  asyncHandler(getValuations),
);
router.post(
  "/properties/:id/valuations",
  verifyRole(...ROLE_GROUPS.PROPERTY_WRITE),
  validate(createValuationSchema),
  asyncHandler(createValuation),
);
router.get(
  "/properties/:id/rentals",
  verifyRole(...ROLE_GROUPS.PROPERTY_READ),
  validate(idParamSchema),
  asyncHandler(getRentals),
);
router.post(
  "/properties/:id/rentals",
  verifyRole(...ROLE_GROUPS.PROPERTY_WRITE),
  validate(createRentalSchema),
  asyncHandler(createRental),
);

export default router;
