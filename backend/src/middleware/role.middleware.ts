import { NextFunction, Request, Response } from "express";
import { query } from "../config/db";
import { HTTP_STATUS } from "../constants/httpStatus";
import { normalizeRole, RoleName, ROLES } from "../constants/roles";
import { ApiError } from "../utils/ApiError";

export function verifyRole(...allowedRoles: RoleName[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const roles = (req.user?.roles ?? []).map((role) => normalizeRole(role));
    const allowed = allowedRoles.map((role) => normalizeRole(role));
    const hasAllowedRole = roles.some((role) => allowed.includes(role));

    if (!hasAllowedRole) {
      next(
        new ApiError(HTTP_STATUS.FORBIDDEN, "Insufficient role permissions"),
      );
      return;
    }

    next();
  };
}

export const authorize = verifyRole;

export function readOwnInvestor(paramName: string) {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    const roles = (req.user?.roles ?? []).map((role) => normalizeRole(role));

    if (!roles.includes(ROLES.INVESTOR)) {
      next();
      return;
    }

    const requestedInvestorId = String(req.params[paramName] ?? req.params.investorId ?? req.params.unifiedInvestorId ?? "");
    const result = await query<{ unified_investor_id: string }>(
      "SELECT unified_investor_id FROM unified_investors WHERE email = $1",
      [req.user?.email]
    );
    const ownInvestorId = result.rows[0]?.unified_investor_id;

    if (!ownInvestorId || requestedInvestorId !== ownInvestorId) {
      next(new ApiError(HTTP_STATUS.FORBIDDEN, "Investors can access only their own data"));
      return;
    }

    next();
  };
}
