import { Router } from "express";
import {
  login,
  loginSchema,
  refresh,
  refreshSchema,
  signup,
  signupSchema,
} from "../controllers/auth.controller";
import { asyncHandler } from "../utils/asyncHandler";
import { validate } from "../validations/validate";

const router = Router();

router.post("/signup", validate(signupSchema), asyncHandler(signup));
router.post("/login", validate(loginSchema), asyncHandler(login));
router.post("/refresh", validate(refreshSchema), asyncHandler(refresh));

export default router;
