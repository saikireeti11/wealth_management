import { NextFunction, Request, Response } from 'express';
import { HTTP_STATUS } from '../constants/httpStatus';
import { normalizeRole, ROLES } from '../constants/roles';
import { ApiError } from '../utils/ApiError';

const rolePermissions: Record<string, string[]> = {
  [ROLES.SUPER_ADMIN]: ['*'],
  [ROLES.ADMIN]: ['USERS_WRITE', 'INVESTORS_WRITE', 'PROPERTIES_WRITE', 'OPERATIONS_READ'],
  [ROLES.RELATIONSHIP_MANAGER]: ['INVESTORS_READ', 'PROPERTIES_READ'],
  [ROLES.OPERATIONS]: ['OPERATIONS_READ', 'OPERATIONS_WRITE'],
  [ROLES.AUDITOR]: ['AUDIT_READ', 'USERS_READ', 'INVESTORS_READ', 'PROPERTIES_READ', 'OPERATIONS_READ'],
  [ROLES.COMPLIANCE]: ['AUDIT_READ', 'USERS_READ', 'INVESTORS_READ', 'PROPERTIES_READ', 'OPERATIONS_READ'],
  [ROLES.INVESTOR]: ['OWN_INVESTOR_READ']
};

export function hasPermission(roles: string[], permission: string): boolean {
  return roles
    .map((role) => normalizeRole(role))
    .some((role) => rolePermissions[role]?.includes('*') || rolePermissions[role]?.includes(permission));
}

export function requirePermission(permission: string) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!hasPermission(req.user?.roles ?? [], permission)) {
      next(new ApiError(HTTP_STATUS.FORBIDDEN, 'Missing required permission'));
      return;
    }

    next();
  };
}
