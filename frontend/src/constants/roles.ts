export const ROLES = Object.freeze({
  SUPER_ADMIN: "SUPER_ADMIN",
  ADMIN: "ADMIN",
  RELATIONSHIP_MANAGER: "RELATIONSHIP_MANAGER",
  OPERATIONS: "OPERATIONS",
  AUDITOR: "AUDITOR",
  INVESTOR: "INVESTOR",
  COMPLIANCE: "COMPLIANCE",
} as const);
export type Role = (typeof ROLES)[keyof typeof ROLES];

export const normalizeRole = (role: Role): Role =>
  role === ROLES.COMPLIANCE ? ROLES.AUDITOR : role;

export const hasRole = (roles: Role[], allowed: Role[]) =>
  roles.map(normalizeRole).some((role) => allowed.includes(role));

export const isSuperAdmin = (roles: Role[]) => hasRole(roles, [ROLES.SUPER_ADMIN]);
export const isAdmin = (roles: Role[]) => hasRole(roles, [ROLES.SUPER_ADMIN, ROLES.ADMIN]);
export const isInvestor = (roles: Role[]) => hasRole(roles, [ROLES.INVESTOR]);
export const isOperations = (roles: Role[]) => hasRole(roles, [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.OPERATIONS]);
export const isAuditor = (roles: Role[]) => hasRole(roles, [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.AUDITOR]);

export const canMutateAssets = (roles: Role[]) => isAdmin(roles);
export const canViewAudit = (roles: Role[]) =>
  hasRole(roles, [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.AUDITOR]);
